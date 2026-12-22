package goapi

import (
	"context"
	"errors"
	"os"
	"sync"
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
	"go.mongodb.org/mongo-driver/v2/x/mongo/driver/connstring"
)

// The connection is shared by every request a warm instance handles.
var database = sync.OnceValues(func() (*mongo.Database, error) {
	uri := os.Getenv("DATABASE_URL")
	cs, err := connstring.Parse(uri)
	if err != nil {
		return nil, errors.New("DATABASE_URL is missing or not valid")
	}
	client, err := mongo.Connect(options.Client().ApplyURI(uri).
		SetServerSelectionTimeout(8 * time.Second).
		SetMaxConnIdleTime(5 * time.Minute))
	if err != nil {
		return nil, err
	}
	return client.Database(cs.Database), nil
})

func lookup(from, local, foreign, as string, then ...bson.M) bson.M {
	if then == nil {
		then = []bson.M{}
	}
	return bson.M{"$lookup": bson.M{
		"from": from, "localField": local, "foreignField": foreign, "as": as, "pipeline": then,
	}}
}

// findForm loads a form with everything the widget shows, in one round trip.
func findForm(ctx context.Context, db *mongo.Database, id bson.ObjectID) (*form, error) {
	cur, err := db.Collection("Feedback").Aggregate(ctx, []bson.M{
		{"$match": bson.M{"_id": id}},
		lookup("Section", "_id", "feedbackId", "sections",
			lookup("FormField", "_id", "sectionId", "formFields")),
		lookup("Theme", "themeId", "_id", "theme"),
		{"$set": bson.M{"theme": bson.M{"$first": "$theme"}}},
	})
	if err != nil {
		return nil, err
	}
	var found []form
	if err := cur.All(ctx, &found); err != nil || len(found) == 0 {
		return nil, err
	}
	f := &found[0]
	for i := range f.Sections {
		// Older sections were saved without their owner.
		if f.Sections[i].UserID.IsZero() {
			f.Sections[i].UserID = f.UserID
		}
	}
	return f, nil
}

// findTarget loads a form's active alerts, or nil if there is no such form.
func findTarget(ctx context.Context, db *mongo.Database, id bson.ObjectID, fields []bson.ObjectID) (*target, error) {
	only := func(names ...string) bson.M {
		p := bson.M{}
		for _, n := range names {
			p[n] = 1
		}
		return bson.M{"$project": p}
	}
	cur, err := db.Collection("Feedback").Aggregate(ctx, []bson.M{
		{"$match": bson.M{"_id": id}},
		{"$project": bson.M{"userId": 1}},
		lookup("Workflow", "userId", "userId", "workflows",
			bson.M{"$match": bson.M{"alertType": "Feedback Complete", "publish": true}},
			only("destination", "selectedFields", "customMessage")),
		lookup("Slack", "userId", "userId", "slack", bson.M{"$limit": 1}, only("slackAccessToken")),
		lookup("DiscordWebhook", "userId", "userId", "discord", bson.M{"$limit": 1}, only("url")),
		lookup("Connections", "userId", "userId", "email",
			bson.M{"$match": bson.M{"type": "Email", "email": bson.M{"$nin": bson.A{nil, ""}}}}, only("email")),
		{"$lookup": bson.M{"from": "FormField", "as": "formFields", "pipeline": []bson.M{
			{"$match": bson.M{"_id": bson.M{"$in": fields}}}, only("label")}}},
	})
	if err != nil {
		return nil, err
	}
	var found []target
	if err := cur.All(ctx, &found); err != nil || len(found) == 0 {
		return nil, err
	}
	return &found[0], nil
}
