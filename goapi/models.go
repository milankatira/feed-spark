package goapi

import (
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
)

// Time is written like a JavaScript date: UTC, always with milliseconds.
type Time struct{ time.Time }

func (t Time) MarshalJSON() ([]byte, error) {
	return []byte(`"` + t.UTC().Format("2006-01-02T15:04:05.000Z") + `"`), nil
}

func (t *Time) UnmarshalBSONValue(kind byte, data []byte) error {
	return bson.UnmarshalValue(bson.Type(kind), data, &t.Time)
}

type theme struct {
	ID             bson.ObjectID `bson:"_id" json:"id"`
	PrimaryColor   string        `bson:"primaryColor" json:"primaryColor"`
	SecondaryColor string        `bson:"secondaryColor" json:"secondaryColor"`
	BorderRadius   string        `bson:"borderRadius" json:"borderRadius"`
	UpdatedAt      Time          `bson:"updatedAt" json:"updatedAt"`
}

type formField struct {
	ID          bson.ObjectID `bson:"_id" json:"id"`
	Label       string        `bson:"label" json:"label"`
	Type        string        `bson:"type" json:"type"`
	Placeholder *string       `bson:"placeholder" json:"placeholder"`
	Required    bool          `bson:"required" json:"required"`
	SectionID   bson.ObjectID `bson:"sectionId" json:"sectionId"`
	Order       int           `bson:"order" json:"order"`
	CreatedAt   Time          `bson:"createdAt" json:"createdAt"`
	UpdatedAt   Time          `bson:"updatedAt" json:"updatedAt"`
	URL         *string       `bson:"url" json:"url"`
}

type section struct {
	ID          bson.ObjectID `bson:"_id" json:"id"`
	Title       string        `bson:"title" json:"title"`
	Description string        `bson:"description" json:"description"`
	Enabled     bool          `bson:"enabled" json:"enabled"`
	FeedbackID  bson.ObjectID `bson:"feedbackId" json:"feedbackId"`
	UserID      bson.ObjectID `bson:"userId" json:"userId"`
	CreatedAt   Time          `bson:"createdAt" json:"createdAt"`
	UpdatedAt   Time          `bson:"updatedAt" json:"updatedAt"`
	Type        string        `bson:"type" json:"type"`
	FormFields  []formField   `bson:"formFields" json:"formFields"`
}

type form struct {
	ID          bson.ObjectID  `bson:"_id" json:"id"`
	Title       string         `bson:"title" json:"title"`
	Description string         `bson:"description" json:"description"`
	UserID      bson.ObjectID  `bson:"userId" json:"userId"`
	ThemeID     *bson.ObjectID `bson:"themeId" json:"themeId"`
	CreatedAt   Time           `bson:"createdAt" json:"createdAt"`
	UpdatedAt   Time           `bson:"updatedAt" json:"updatedAt"`
	Sections    []section      `bson:"sections" json:"sections"`
	Theme       *theme         `bson:"theme" json:"theme"`
}

type workflow struct {
	ID             bson.ObjectID `bson:"_id"`
	Destination    string        `bson:"destination"`
	SelectedFields []string      `bson:"selectedFields"`
	CustomMessage  string        `bson:"customMessage"`
}

// target is where a form's alerts go.
type target struct {
	Workflows []workflow `bson:"workflows"`
	Slack     []struct {
		Token string `bson:"slackAccessToken"`
	} `bson:"slack"`
	Discord []struct {
		URL string `bson:"url"`
	} `bson:"discord"`
	Email []struct {
		Address string `bson:"email"`
	} `bson:"email"`
	FormFields []struct {
		ID    bson.ObjectID `bson:"_id"`
		Label string        `bson:"label"`
	} `bson:"formFields"`
}
