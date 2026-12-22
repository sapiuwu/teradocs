package routes

import (
	"net/http"

	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/admin"
	"app/handlers/landing"
	"app/handlers/portal"
	"app/handlers/verify"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", landing.Show)
	route.Get("/verify/{tenant}", verify.Portal)

	route.Prefix("/admin").Group(func(route *routing.Router) {
		route.Get("/", admin.Dashboard)
		route.Get("/login", admin.Login)
		route.Get("/documents", admin.Documents)
		route.Get("/requests", admin.Requests)
		route.Get("/organizations", admin.Organizations)
		route.Get("/document-types", admin.DocumentTypes)
		route.Get("/admins", admin.Admins)
		route.Get("/users", admin.Users)
		route.Get("/api-keys", admin.ApiKeys)
		route.Get("/analytics", admin.Analytics)
		route.Get("/audit", admin.Audit)
		route.Get("/compliance", admin.Compliance)
		route.Get("/settings", admin.Settings)
	})

	route.Prefix("/portal").Group(func(route *routing.Router) {
		route.Get("/", portal.Dashboard)
		route.Get("/login", portal.Login)
		route.Get("/documents", portal.Documents)
		route.Get("/verify", portal.Verify)
		route.Get("/requests", portal.Requests)
		route.Get("/catalog", portal.Catalog)
		route.Get("/notifications", portal.Notifications)
		route.Get("/profile", portal.Profile)
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
