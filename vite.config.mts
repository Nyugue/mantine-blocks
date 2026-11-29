import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [reactRouter()],
	css: {
		modules: { generateScopedName: "[name]__[local]" },
	},
	resolve: { tsconfigPaths: true },
	ssr: { noExternal: ["stdnum"] },
});
