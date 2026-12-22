package feature_test

import (
	"testing"

	"app/tests"
)

func TestTheLandingPageRenders(t *testing.T) {
	client := tests.New(t)

	client.Get("/").AssertOK().AssertInertia("Landing")
	client.Get("/verify/kemenkes").AssertOK().AssertInertia("Portal").AssertProp("slug", "kemenkes")
}

func TestTheAdminPagesRender(t *testing.T) {
	client := tests.New(t)

	pages := map[string]string{
		"/admin/login":          "Admin/Login",
		"/admin":                "Admin/Dashboard",
		"/admin/documents":      "Admin/Documents",
		"/admin/requests":       "Admin/Requests",
		"/admin/organizations":  "Admin/Organizations",
		"/admin/document-types": "Admin/DocumentTypes",
		"/admin/admins":         "Admin/Admins",
		"/admin/users":          "Admin/PortalUsers",
		"/admin/api-keys":       "Admin/ApiKeys",
		"/admin/analytics":      "Admin/Analytics",
		"/admin/audit":          "Admin/Audit",
		"/admin/compliance":     "Admin/Compliance",
		"/admin/settings":       "Admin/Settings",
	}

	for path, component := range pages {
		client.Get(path).AssertOK().AssertInertia(component)
	}
}

func TestThePortalPagesRender(t *testing.T) {
	client := tests.New(t)

	pages := map[string]string{
		"/portal/login":         "Portal/Login",
		"/portal":               "Portal/Dashboard",
		"/portal/documents":     "Portal/Documents",
		"/portal/verify":        "Portal/Verify",
		"/portal/requests":      "Portal/Requests",
		"/portal/catalog":       "Portal/Catalog",
		"/portal/notifications": "Portal/Notifications",
		"/portal/profile":       "Portal/Profile",
	}

	for path, component := range pages {
		client.Get(path).AssertOK().AssertInertia(component)
	}
}

func TestUnknownPagesReturnNotFound(t *testing.T) {
	client := tests.New(t)

	client.Get("/does-not-exist").AssertNotFound()
}
