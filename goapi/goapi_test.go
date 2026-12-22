package goapi

import (
	"bufio"
	"context"
	"crypto/tls"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"net"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"sync"
	"testing"

	"go.mongodb.org/mongo-driver/v2/bson"
)

func TestBadRequestsNeedNoDatabase(t *testing.T) {
	t.Setenv("DATABASE_URL", "")
	for name, c := range map[string]struct {
		body string
		want int
	}{
		"broken JSON":    {`{oops`, 400},
		"no answers":     {`{"feedbackId":"a","responses":[]}`, 400},
		"bad form id":    {`{"feedbackId":"a","responses":[{"sectionId":"aaaaaaaaaaaaaaaaaaaaaaaa","formFieldId":"aaaaaaaaaaaaaaaaaaaaaaaa","answer":"x"}]}`, 400},
		"missing answer": {`{"feedbackId":"aaaaaaaaaaaaaaaaaaaaaaaa","responses":[{"sectionId":"aaaaaaaaaaaaaaaaaaaaaaaa","formFieldId":"aaaaaaaaaaaaaaaaaaaaaaaa"}]}`, 400},
	} {
		w := httptest.NewRecorder()
		Submit(w, httptest.NewRequest("POST", "/api/submit", strings.NewReader(c.body)))
		if w.Code != c.want || w.Header().Get("Access-Control-Allow-Origin") != "*" {
			t.Errorf("%s: got %d %v", name, w.Code, w.Header())
		}
	}
	w := httptest.NewRecorder()
	GetForm(w, httptest.NewRequest("OPTIONS", "/api/feedback/x", nil), "x")
	if w.Code != 204 {
		t.Errorf("preflight: got %d", w.Code)
	}
}

func TestVisitorLocation(t *testing.T) {
	h := http.Header{}
	h.Set("x-vercel-ip-country", "DE")
	h.Set("x-vercel-ip-city", "M%C3%BCnchen")
	got := fmt.Sprint(visitorLocation(h))
	if want := fmt.Sprint(bson.D{{Key: "country", Value: "DE"}, {Key: "city", Value: "München"}}); got != want {
		t.Errorf("got %s, want %s", got, want)
	}
}

func alertTarget(destination string) (*target, []answer) {
	id := bson.NewObjectID()
	to := &target{Workflows: []workflow{{Destination: destination, SelectedFields: []string{id.Hex()}, CustomMessage: "From @NAME (work)!"}}}
	to.FormFields = append(to.FormFields, struct {
		ID    bson.ObjectID `bson:"_id"`
		Label string        `bson:"label"`
	}{id, "Name (work)"})
	return to, []answer{{FormFieldID: id, Answer: "$1 <Asha>"}}
}

func TestSlackAlertGoesToJoinedChannels(t *testing.T) {
	var mu sync.Mutex
	var sent []string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Authorization") != "Bearer tok" {
			t.Error("missing token")
		}
		if strings.HasPrefix(r.URL.Path, "/conversations.list") {
			fmt.Fprint(w, `{"ok":true,"channels":[{"id":"A","is_member":true},{"id":"B"},{"id":"C","is_member":true}]}`)
			return
		}
		var m map[string]string
		json.NewDecoder(r.Body).Decode(&m)
		mu.Lock()
		sent = append(sent, m["channel"]+": "+m["text"])
		mu.Unlock()
		fmt.Fprint(w, `{"ok":true}`)
	}))
	defer srv.Close()
	defer func(old string) { slackAPI = old }(slackAPI)
	slackAPI = srv.URL + "/"

	to, answers := alertTarget("Slack")
	to.Slack = append(to.Slack, struct {
		Token string `bson:"slackAccessToken"`
	}{"tok"})
	sendAlerts(context.Background(), to, answers)
	slices.Sort(sent)
	if got := strings.Join(sent, "|"); got != "A: From $1 <Asha>!|C: From $1 <Asha>!" {
		t.Errorf("sent %q", got)
	}
}

func TestEmailAlert(t *testing.T) {
	// httptest provides a certificate for example.com and 127.0.0.1.
	web := httptest.NewUnstartedServer(nil)
	web.StartTLS()
	defer web.Close()
	ln, err := tls.Listen("tcp", "127.0.0.1:0", &tls.Config{Certificates: web.TLS.Certificates})
	if err != nil {
		t.Fatal(err)
	}
	defer ln.Close()
	defer func(old *tls.Config) { smtpTLS = old }(smtpTLS)
	smtpTLS = &tls.Config{RootCAs: web.Client().Transport.(*http.Transport).TLSClientConfig.RootCAs}

	got := make(chan string, 1)
	go func() {
		conn, err := ln.Accept()
		if err != nil {
			return
		}
		defer conn.Close()
		in, log := bufio.NewScanner(conn), strings.Builder{}
		fmt.Fprint(conn, "220 hi\r\n")
		for data := false; in.Scan(); {
			line := in.Text()
			log.WriteString(line + "\n")
			switch {
			case data && line != ".":
			case data:
				data = false
				fmt.Fprint(conn, "250 ok\r\n")
			case strings.HasPrefix(line, "EHLO"):
				fmt.Fprint(conn, "250-hi\r\n250 AUTH PLAIN\r\n")
			case strings.HasPrefix(line, "AUTH"):
				fmt.Fprint(conn, "235 ok\r\n")
			case line == "DATA":
				data = true
				fmt.Fprint(conn, "354 go\r\n")
			case line == "QUIT":
				fmt.Fprint(conn, "221 bye\r\n")
				got <- log.String()
				return
			default:
				fmt.Fprint(conn, "250 ok\r\n")
			}
		}
	}()
	host, port, _ := net.SplitHostPort(ln.Addr().String())
	for k, v := range map[string]string{"SMTP_HOST": host, "SMTP_PORT": port, "SMTP_USER": "u", "SMTP_PASSWORD": "p", "SMTP_FROM_EMAIL": "FeedSpark <from@example.com>"} {
		t.Setenv(k, v)
	}

	to, answers := alertTarget("Email")
	to.Email = append(to.Email, struct {
		Address string `bson:"email"`
	}{"to@example.com"})
	sendAlerts(context.Background(), to, answers)
	select {
	case log := <-got:
		if !strings.Contains(log, "MAIL FROM:<from@example.com>") || !strings.Contains(log, "RCPT TO:<to@example.com>") {
			t.Errorf("wrong addresses:\n%s", log)
		}
		_, body, _ := strings.Cut(log, "base64\n\n")
		body, _, _ = strings.Cut(body, "\n.\n")
		html, err := base64.StdEncoding.DecodeString(strings.ReplaceAll(body, "\n", ""))
		if err != nil || !strings.Contains(string(html), "From $1 &lt;Asha&gt;!") {
			t.Errorf("the message is missing or not escaped (%v)", err)
		}
	default:
		t.Fatal("no email was sent")
	}
}
