import { index, layout, type RouteConfig, route } from "@react-router/dev/routes";

export default [
	layout("Shell.tsx", [index("routes/home.tsx"), route(":name", "routes/component.tsx")]),
	route("examples/tracker", "examples/tracker/TrackerLayout.tsx", [
		index("examples/tracker/routes/home.tsx"),
		route("issues", "examples/tracker/IssuesPage.tsx"),
		route("board", "examples/tracker/BoardPage.tsx"),
	]),
] satisfies RouteConfig;
