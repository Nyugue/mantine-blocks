import { reactRouter } from "@react-router/dev/vite";
import babel from "@rolldown/plugin-babel";
import { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
	base: process.env.BASE_PATH ?? "/",
	plugins: [reactRouter(), babel({ presets: [reactCompilerPreset()] })],
	css: {
		modules: { generateScopedName: "[name]__[local]" },
	},
	resolve: { tsconfigPaths: true },
	// stdnum gives Node its CommonJS build, which dev SSR runs only pre-bundled, resolved from the root package.json
	ssr: { noExternal: ["stdnum"], optimizeDeps: { include: ["stdnum"] } },
});
