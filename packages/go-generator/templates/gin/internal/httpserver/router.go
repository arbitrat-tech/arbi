package httpserver

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"{{MODULE_PATH}}/internal/modules/users"
)

func NewRouter() http.Handler {
	r := gin.New()
	r.Use(gin.Logger(), gin.Recovery())

	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":  "ok",
			"service": "{{PROJECT_NAME}}",
		})
	})

	repo := users.NewMemoryRepository()
	service := users.NewService(repo)
	handler := users.NewHandler(service)
	handler.Register(r.Group("/users"))

	return r
}
