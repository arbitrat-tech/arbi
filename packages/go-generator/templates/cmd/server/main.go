package main

import (
	"log"
	"net/http"
	"os"

	"{{MODULE_PATH}}/internal/httpserver"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "{{PORT}}"
	}

	router := httpserver.NewRouter()
	log.Printf("listening on :%s", port)
	if err := http.ListenAndServe(":"+port, router); err != nil {
		log.Fatal(err)
	}
}
