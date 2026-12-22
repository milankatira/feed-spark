// Command api runs the widget's endpoints on this computer. On Vercel,
// api/widget.go does this instead.
package main

import (
	"cmp"
	"log"
	"net/http"
	"os"

	"github.com/joho/godotenv"
	"github.com/milankatira/feed-spark/goapi"
)

func main() {
	_ = godotenv.Load()
	http.HandleFunc("/api/feedback/{id}", func(w http.ResponseWriter, r *http.Request) {
		goapi.GetForm(w, r, r.PathValue("id"))
	})
	http.HandleFunc("/api/submit", goapi.Submit)
	addr := "localhost:" + cmp.Or(os.Getenv("GO_API_PORT"), "8080")
	log.Printf("Go API on http://%s", addr)
	log.Fatal(http.ListenAndServe(addr, nil))
}
