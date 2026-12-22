package goapi

import (
	"bytes"
	"context"
	"crypto/tls"
	_ "embed"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"html/template"
	"io"
	"log"
	"net"
	"net/http"
	"net/smtp"
	"net/url"
	"os"
	"regexp"
	"slices"
	"strings"
	"sync"
	"time"
)

//go:embed email.html
var emailHTML string

var (
	emailTemplate = template.Must(template.New("email").Parse(emailHTML))
	client        = &http.Client{Timeout: 10 * time.Second}
	slackAPI      = "https://slack.com/api/"
	smtpTLS       = &tls.Config{}
)

// fillMessage swaps each @label for that field's answer.
func fillMessage(text string, answers []answer, to *target) string {
	for _, a := range answers {
		label := "Unknown Field"
		for _, f := range to.FormFields {
			if f.ID == a.FormFieldID {
				label = f.Label
			}
		}
		at := regexp.MustCompile("(?i)" + regexp.QuoteMeta("@"+label))
		text = at.ReplaceAllLiteralString(text, a.Answer)
	}
	return text
}

// sendAlerts runs all alerts at once. The answers are already saved, so a
// failed alert is logged and does not fail the submission.
func sendAlerts(ctx context.Context, to *target, answers []answer) {
	var wg sync.WaitGroup
	send := func(kind string, f func() error) {
		wg.Add(1)
		go func() {
			defer wg.Done()
			if err := f(); err != nil {
				log.Printf("%s alert failed: %v", kind, err)
			}
		}()
	}
	for _, wf := range to.Workflows {
		if !slices.ContainsFunc(answers, func(a answer) bool {
			return slices.Contains(wf.SelectedFields, a.FormFieldID.Hex())
		}) {
			continue
		}
		text := fillMessage(wf.CustomMessage, answers, to)
		switch strings.ToLower(wf.Destination) {
		case "slack":
			if len(to.Slack) > 0 && text != "" {
				send("Slack", func() error { return postToSlack(ctx, to.Slack[0].Token, text) })
			}
		case "discord":
			if len(to.Discord) > 0 {
				send("Discord", func() error {
					return call(ctx, http.MethodPost, to.Discord[0].URL, "", map[string]string{"content": text}, nil)
				})
			}
		case "email":
			for _, e := range to.Email {
				send("Email", func() error { return sendEmail(ctx, e.Address, text) })
			}
		}
	}
	wg.Wait()
}

func call(ctx context.Context, method, target, token string, body, out any) error {
	var payload io.Reader
	if body != nil {
		b, err := json.Marshal(body)
		if err != nil {
			return err
		}
		payload = bytes.NewReader(b)
	}
	req, err := http.NewRequestWithContext(ctx, method, target, payload)
	if err != nil {
		return errors.New("the address is not valid")
	}
	req.Header.Set("Content-Type", "application/json; charset=utf-8")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	res, err := client.Do(req)
	if err != nil {
		// The full error holds the URL, and a Discord URL is a secret.
		var ue *url.Error
		if errors.As(err, &ue) {
			return ue.Err
		}
		return err
	}
	defer res.Body.Close()
	if res.StatusCode >= 300 {
		return fmt.Errorf("status %d", res.StatusCode)
	}
	if out == nil {
		return nil
	}
	return json.NewDecoder(res.Body).Decode(out)
}

func postToSlack(ctx context.Context, token, text string) error {
	var list struct {
		OK       bool   `json:"ok"`
		Error    string `json:"error"`
		Channels []struct {
			ID       string `json:"id"`
			IsMember bool   `json:"is_member"`
		} `json:"channels"`
	}
	err := call(ctx, http.MethodGet, slackAPI+"conversations.list?types=public_channel%2Cprivate_channel&limit=200", token, nil, &list)
	if err != nil {
		return err
	}
	if !list.OK {
		return fmt.Errorf("listing channels: %s", list.Error)
	}
	errs := make([]error, len(list.Channels))
	var wg sync.WaitGroup
	for i, ch := range list.Channels {
		if !ch.IsMember {
			continue
		}
		wg.Add(1)
		go func() {
			defer wg.Done()
			var res struct {
				OK    bool   `json:"ok"`
				Error string `json:"error"`
			}
			errs[i] = call(ctx, http.MethodPost, slackAPI+"chat.postMessage", token, map[string]string{"channel": ch.ID, "text": text}, &res)
			if errs[i] == nil && !res.OK {
				errs[i] = fmt.Errorf("posting to %s: %s", ch.ID, res.Error)
			}
		}()
	}
	wg.Wait()
	return errors.Join(errs...)
}

func buildEmail(from, to, text string) ([]byte, error) {
	if strings.ContainsAny(from+to, "\r\n") {
		return nil, errors.New("the address is not valid")
	}
	var html bytes.Buffer
	if err := emailTemplate.Execute(&html, text); err != nil {
		return nil, err
	}
	var msg bytes.Buffer
	fmt.Fprintf(&msg, "From: %s\r\nTo: %s\r\nSubject: New Feedback Submission\r\nDate: %s\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n",
		from, to, time.Now().Format(time.RFC1123Z))
	body := base64.StdEncoding.EncodeToString(html.Bytes())
	for len(body) > 76 {
		msg.WriteString(body[:76] + "\r\n")
		body = body[76:]
	}
	msg.WriteString(body + "\r\n")
	return msg.Bytes(), nil
}

func sendEmail(ctx context.Context, to, text string) error {
	host, from := os.Getenv("SMTP_HOST"), os.Getenv("SMTP_FROM_EMAIL")
	msg, err := buildEmail(from, to, text)
	if err != nil {
		return err
	}
	ctx, cancel := context.WithTimeout(ctx, 15*time.Second)
	defer cancel()
	config := smtpTLS.Clone()
	config.ServerName = host
	conn, err := (&tls.Dialer{Config: config}).
		DialContext(ctx, "tcp", net.JoinHostPort(host, os.Getenv("SMTP_PORT")))
	if err != nil {
		return err
	}
	defer conn.Close()
	deadline, _ := ctx.Deadline()
	conn.SetDeadline(deadline)
	c, err := smtp.NewClient(conn, host)
	if err != nil {
		return err
	}
	if err := c.Auth(smtp.PlainAuth("", os.Getenv("SMTP_USER"), os.Getenv("SMTP_PASSWORD"), host)); err != nil {
		return err
	}
	if err := c.Mail(address(from)); err != nil {
		return err
	}
	if err := c.Rcpt(address(to)); err != nil {
		return err
	}
	w, err := c.Data()
	if err != nil {
		return err
	}
	if _, err := w.Write(msg); err != nil {
		return err
	}
	if err := w.Close(); err != nil {
		return err
	}
	return c.Quit()
}

// address takes the plain address out of "Name <me@example.com>".
func address(s string) string {
	if i, j := strings.LastIndex(s, "<"), strings.LastIndex(s, ">"); i >= 0 && j > i {
		return s[i+1 : j]
	}
	return strings.TrimSpace(s)
}
