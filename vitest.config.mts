import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
	plugins: [react()],
	resolve: { tsconfigPaths: true },
	test: {
		environment: "jsdom",
		setupFiles: ["./packages/mantine-blocks/src/test/setup.ts"],
		include: ["{packages/*/src,docs}/**/*.test.{ts,tsx}"],
		passWithNoTests: true,
		css: { modules: { classNameStrategy: "non-scoped" } },
	},
});
