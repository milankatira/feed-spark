// Package handler is the Vercel function for the widget's endpoints. One
// function serves both, so loading a form also warms up submitting it.
package handler

import (
	"net/http"

	"github.com/milankatira/feed-spark/goapi"
)

// Handler gets its route from the rewrites in vercel.json.
func Handler(w http.ResponseWriter, r *http.Request) {
	switch q := r.URL.Query(); q.Get("route") {
	case "feedback":
		goapi.GetForm(w, r, q.Get("id"))
	case "submit":
		goapi.Submit(w, r)
	default:
		http.NotFound(w, r)
	}
}
