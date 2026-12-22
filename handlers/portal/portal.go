package portal

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"
)

func Login(r *web.Request) *web.Response {
	return inertia.Render("Portal/Login")
}

func Dashboard(r *web.Request) *web.Response {
	return inertia.Render("Portal/Dashboard")
}

func Documents(r *web.Request) *web.Response {
	return inertia.Render("Portal/Documents")
}

func Verify(r *web.Request) *web.Response {
	return inertia.Render("Portal/Verify")
}

func Requests(r *web.Request) *web.Response {
	return inertia.Render("Portal/Requests")
}

func Catalog(r *web.Request) *web.Response {
	return inertia.Render("Portal/Catalog")
}

func Notifications(r *web.Request) *web.Response {
	return inertia.Render("Portal/Notifications")
}

func Profile(r *web.Request) *web.Response {
	return inertia.Render("Portal/Profile")
}
