package admin

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"
)

func Login(r *web.Request) *web.Response {
	return inertia.Render("Admin/Login")
}

func Dashboard(r *web.Request) *web.Response {
	return inertia.Render("Admin/Dashboard")
}

func Documents(r *web.Request) *web.Response {
	return inertia.Render("Admin/Documents")
}

func Requests(r *web.Request) *web.Response {
	return inertia.Render("Admin/Requests")
}

func Organizations(r *web.Request) *web.Response {
	return inertia.Render("Admin/Organizations")
}

func DocumentTypes(r *web.Request) *web.Response {
	return inertia.Render("Admin/DocumentTypes")
}

func Admins(r *web.Request) *web.Response {
	return inertia.Render("Admin/Admins")
}

func Users(r *web.Request) *web.Response {
	return inertia.Render("Admin/PortalUsers")
}

func ApiKeys(r *web.Request) *web.Response {
	return inertia.Render("Admin/ApiKeys")
}

func Analytics(r *web.Request) *web.Response {
	return inertia.Render("Admin/Analytics")
}

func Audit(r *web.Request) *web.Response {
	return inertia.Render("Admin/Audit")
}

func Compliance(r *web.Request) *web.Response {
	return inertia.Render("Admin/Compliance")
}

func Settings(r *web.Request) *web.Response {
	return inertia.Render("Admin/Settings")
}
