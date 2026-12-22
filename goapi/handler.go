// Package goapi serves the two public endpoints the feedback widget calls.
package goapi

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"net/url"
	"strings"
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"golang.org/x/sync/errgroup"
)

const maxBody = 4 << 20

func reply(w http.ResponseWriter, status int, body any) {
	var buf bytes.Buffer
	enc := json.NewEncoder(&buf)
	enc.SetEscapeHTML(false)
	if err := enc.Encode(body); err != nil {
		log.Printf("encoding the response: %v", err)
		http.Error(w, `{"error":"Internal error"}`, http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	w.Write(bytes.TrimRight(buf.Bytes(), "\n"))
}

func fail(w http.ResponseWriter, status int, message string) {
	reply(w, status, map[string]string{"error": message})
}

// allow answers preflight requests and wrong methods. The widget runs on other
// people's sites, so any origin may call.
func allow(w http.ResponseWriter, r *http.Request, method string) bool {
	h := w.Header()
	h.Set("Access-Control-Allow-Origin", "*")
	h.Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
	h.Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
	if r.Method == method || (method == http.MethodGet && r.Method == http.MethodHead) {
		return true
	}
	h.Set("Allow", method+", OPTIONS")
	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusNoContent)
	} else {
		w.WriteHeader(http.StatusMethodNotAllowed)
	}
	return false
}

// GetForm answers GET /api/feedback/{id}.
func GetForm(w http.ResponseWriter, r *http.Request, id string) {
	if !allow(w, r, http.MethodGet) {
		return
	}
	oid, err := bson.ObjectIDFromHex(strings.TrimSpace(id))
	if err != nil {
		fail(w, http.StatusBadRequest, "Invalid feedback ID.")
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 10*time.Second)
	defer cancel()

	db, err := database()
	var f *form
	if err == nil {
		f, err = findForm(ctx, db, oid)
	}
	switch {
	case err != nil:
		log.Printf("loading form %s: %v", oid.Hex(), err)
		fail(w, http.StatusInternalServerError, "Failed to fetch feedback form.")
	case f == nil:
		fail(w, http.StatusNotFound, "Feedback form not found.")
	default:
		reply(w, http.StatusOK, map[string]any{"data": f})
	}
}

type answer struct {
	SectionID   bson.ObjectID
	FormFieldID bson.ObjectID
	Answer      string
}

func (a *answer) UnmarshalJSON(b []byte) error {
	var in struct {
		SectionID   string  `json:"sectionId"`
		FormFieldID string  `json:"formFieldId"`
		Answer      *string `json:"answer"`
	}
	if err := json.Unmarshal(b, &in); err != nil {
		return err
	}
	if in.Answer == nil {
		return errors.New("answer is missing")
	}
	var err error
	if a.SectionID, err = bson.ObjectIDFromHex(in.SectionID); err != nil {
		return err
	}
	a.Answer = *in.Answer
	a.FormFieldID, err = bson.ObjectIDFromHex(in.FormFieldID)
	return err
}

// visitorLocation is worked out by Vercel. Anything the widget claims is
// ignored, because older versions send the same made-up place every time.
func visitorLocation(h http.Header) bson.D {
	var place bson.D
	for _, f := range [][2]string{
		{"country", "Country"}, {"region", "Country-Region"}, {"city", "City"}, {"timezone", "Timezone"},
	} {
		v := h.Get("X-Vercel-Ip-" + f[1])
		if v == "" {
			continue
		}
		// City names arrive URL-encoded.
		if s, err := url.PathUnescape(v); err == nil {
			v = s
		}
		place = append(place, bson.E{Key: f[0], Value: v})
	}
	return place
}

// Submit answers POST /api/submit.
func Submit(w http.ResponseWriter, r *http.Request) {
	if !allow(w, r, http.MethodPost) {
		return
	}
	var in struct {
		FeedbackID  string   `json:"feedbackId"`
		GuestUserID string   `json:"guestUserId"`
		Responses   []answer `json:"responses"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBody)).Decode(&in); err != nil {
		fail(w, http.StatusBadRequest, "The request is not valid.")
		return
	}
	if in.FeedbackID == "" || len(in.Responses) == 0 {
		fail(w, http.StatusBadRequest, "Feedback ID and responses are required.")
		return
	}
	formID, err := bson.ObjectIDFromHex(in.FeedbackID)
	if err != nil {
		fail(w, http.StatusBadRequest, "Invalid feedback ID.")
		return
	}
	var guestID bson.ObjectID
	newGuest := in.GuestUserID == ""
	if newGuest {
		guestID = bson.NewObjectID()
	} else if guestID, err = bson.ObjectIDFromHex(in.GuestUserID); err != nil {
		fail(w, http.StatusNotFound, "Invalid guest user ID. User not found.")
		return
	}

	// Alerts can be slow, and a visitor who leaves must not stop the save.
	ctx, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), 25*time.Second)
	defer cancel()

	db, err := database()
	if err != nil {
		log.Printf("submitting: %v", err)
		fail(w, http.StatusInternalServerError, "Failed to submit form")
		return
	}

	// Check first, so a bad request leaves nothing behind.
	fields := make([]bson.ObjectID, len(in.Responses))
	for i, a := range in.Responses {
		fields[i] = a.FormFieldID
	}
	var to *target
	guestFound := newGuest
	read, rctx := errgroup.WithContext(ctx)
	read.Go(func() (err error) {
		to, err = findTarget(rctx, db, formID, fields)
		return err
	})
	if !newGuest {
		read.Go(func() error {
			err := db.Collection("GuestUser").FindOne(rctx, bson.M{"_id": guestID}).Err()
			if errors.Is(err, mongo.ErrNoDocuments) {
				return nil
			}
			guestFound = err == nil
			return err
		})
	}
	if err := read.Wait(); err != nil {
		log.Printf("submitting to %s: %v", formID.Hex(), err)
		fail(w, http.StatusInternalServerError, "Failed to submit form")
		return
	}
	if !guestFound {
		fail(w, http.StatusNotFound, "Invalid guest user ID. User not found.")
		return
	}
	if to == nil {
		fail(w, http.StatusNotFound, "Feedback not found.")
		return
	}

	submissionID := bson.NewObjectID()
	if err := save(ctx, db, formID, submissionID, guestID, newGuest, in.Responses, visitorLocation(r.Header)); err != nil {
		log.Printf("saving a submission to %s: %v", formID.Hex(), err)
		fail(w, http.StatusInternalServerError, "Failed to submit form")
		return
	}

	if len(to.Workflows) == 0 {
		reply(w, http.StatusOK, map[string]string{"message": "No active workflows for this feedback."})
		return
	}
	sendAlerts(ctx, to, in.Responses)
	reply(w, http.StatusCreated, struct {
		Message      string `json:"message"`
		SubmissionID string `json:"submissionId"`
		GuestUser    string `json:"guestUser"`
	}{"Form submitted successfully and workflows executed.", submissionID.Hex(), guestID.Hex()})
}

// save writes the records together. The IDs are made here, so no write has to
// wait for another. A failed write takes the others back out.
func save(ctx context.Context, db *mongo.Database, formID, submissionID, guestID bson.ObjectID, newGuest bool, answers []answer, place bson.D) error {
	now := time.Now()
	submission := append(bson.D{
		{Key: "_id", Value: submissionID}, {Key: "feedbackId", Value: formID}, {Key: "guestUserId", Value: guestID},
		// Required by the schema. The visitor's address is not kept.
		{Key: "ipAddress", Value: ""},
	}, place...)
	submission = append(submission, bson.E{Key: "createdAt", Value: now}, bson.E{Key: "updatedAt", Value: now})
	docs := make([]any, len(answers))
	for i, a := range answers {
		docs[i] = bson.D{
			{Key: "submissionId", Value: submissionID}, {Key: "sectionId", Value: a.SectionID},
			{Key: "formFieldId", Value: a.FormFieldID}, {Key: "answer", Value: a.Answer},
			{Key: "createdAt", Value: now}, {Key: "updatedAt", Value: now},
		}
	}

	// Not tied together: a cancelled write could still land after the cleanup.
	var g errgroup.Group
	if newGuest {
		g.Go(func() error {
			_, err := db.Collection("GuestUser").InsertOne(ctx, bson.D{
				{Key: "_id", Value: guestID}, {Key: "formFieldId", Value: answers[0].FormFieldID}})
			return err
		})
	}
	g.Go(func() error {
		_, err := db.Collection("Submission").InsertOne(ctx, submission)
		return err
	})
	g.Go(func() error {
		_, err := db.Collection("Response").InsertMany(ctx, docs)
		return err
	})
	err := g.Wait()
	if err != nil {
		undo, cancel := context.WithTimeout(context.WithoutCancel(ctx), 5*time.Second)
		defer cancel()
		db.Collection("Response").DeleteMany(undo, bson.M{"submissionId": submissionID})
		db.Collection("Submission").DeleteOne(undo, bson.M{"_id": submissionID})
		if newGuest {
			db.Collection("GuestUser").DeleteOne(undo, bson.M{"_id": guestID})
		}
	}
	return err
}
