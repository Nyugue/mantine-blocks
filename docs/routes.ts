import { index, layout, type RouteConfig, route } from "@react-router/dev/routes";

export default [
	layout("Shell.tsx", [
		index("routes/home.tsx"),
		route("components", "routes/components.tsx"),
		route("resources", "routes/resources.tsx"),
		route("adopting", "routes/adopting.tsx"),
		route("fields", "routes/fields.tsx"),
		route(":entry?/:name", "routes/component.tsx"),
	]),
	route("examples/tracker", "examples/tracker/TrackerLayout.tsx", [
		route("sign-in", "examples/tracker/SignInPage.tsx"),
		layout("examples/tracker/TrackerFrame.tsx", [
			index("examples/tracker/routes/home.tsx"),
			route("issues", "examples/tracker/IssuesPage.tsx"),
			route("board", "examples/tracker/BoardPage.tsx"),
			route("settings", "examples/tracker/SettingsPage.tsx", [
				route("members", "examples/tracker/MembersPage.tsx"),
				route("roles", "examples/tracker/RolesPage.tsx"),
				route("api-keys", "examples/tracker/ApiKeysPage.tsx"),
				route("billing", "examples/tracker/BillingPage.tsx"),
			]),
		]),
	]),
	route("examples/backoffice", "examples/backoffice/BackofficeLayout.tsx", [
		layout("examples/backoffice/BackofficeFrame.tsx", [
			index("examples/backoffice/OverviewPage.tsx"),
			route("customers", "examples/backoffice/CustomersPage.tsx"),
			route("customers/new", "examples/backoffice/CustomerFormPage.tsx", { id: "backoffice-new-customer" }),
			route("customers/:id", "examples/backoffice/CustomerPage.tsx"),
			route("customers/:id/edit", "examples/backoffice/CustomerFormPage.tsx", { id: "backoffice-edit-customer" }),
			route("audit-log", "examples/backoffice/AuditLogPage.tsx"),
		]),
	]),
] satisfies RouteConfig;
