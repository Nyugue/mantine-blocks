import { index, layout, type RouteConfig, route } from "@react-router/dev/routes";

export default [
	layout("Shell.tsx", [
		index("routes/home.tsx"),
		route("blocks", "routes/blocks.tsx"),
		route("admin-kit", "routes/adminKit.tsx"),
		route("saas-kit", "routes/saasKit.tsx"),
		route("components", "routes/components.tsx"),
		route("adopting", "routes/adopting.tsx"),
		route("fields", "routes/fields.tsx"),
		route("translating", "routes/translating.tsx"),
		route(":entry?/:name", "routes/component.tsx"),
	]),
	route("llms.txt", "routes/llms.ts"),
	route("llms-full.txt", "routes/llmsFull.ts"),
	route("examples/ecommerce/*", "examples/ecommerce/EcommerceApp.tsx"),
	route("examples/saas/*", "examples/saas/SaasApp.tsx"),
] satisfies RouteConfig;
