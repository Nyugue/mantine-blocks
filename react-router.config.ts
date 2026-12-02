import { globSync } from "node:fs";
import { basename, dirname } from "node:path";
import type { Config } from "@react-router/dev/config";

const pageNames = globSync("src/components/*/*.md").map((path) => basename(dirname(path)));

export default {
	appDirectory: "docs",
	basename: process.env.BASE_PATH ?? "/",
	ssr: false,
	prerender: [
		"/",
		...pageNames.map((name) => `/${name}`),
		"/examples/tracker",
		"/examples/tracker/issues",
		"/examples/tracker/board",
		"/examples/tracker/sign-in",
		"/examples/tracker/settings",
		"/examples/tracker/settings/members",
		"/examples/tracker/settings/roles",
		"/examples/tracker/settings/api-keys",
		"/examples/tracker/settings/billing",
		"/examples/backoffice",
		"/examples/backoffice/customers",
		"/examples/backoffice/audit-log",
	],
	future: { unstable_optimizeDeps: true },
} satisfies Config;
