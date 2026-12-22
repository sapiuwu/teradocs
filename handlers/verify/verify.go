package verify

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"
)

func Show(r *web.Request) *web.Response {
	return inertia.Render("Verify")
}

func Portal(r *web.Request) *web.Response {
	return inertia.Render("Portal", inertia.Props{"slug": r.PathValue("tenant")})
}
