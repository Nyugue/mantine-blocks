/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [react()],
	css: {
		modules: { generateScopedName: "[name]__[local]" },
	},
	test: {
		environment: "jsdom",
		setupFiles: ["./src/test/setup.ts"],
		include: ["src/**/*.test.tsx", "docs/**/*.test.tsx"],
		css: { modules: { classNameStrategy: "non-scoped" } },
	},
});
