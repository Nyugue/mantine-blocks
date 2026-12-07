import { globSync, readFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import type { Config } from "@react-router/dev/config";
import { blockNavigation } from "./docs/navigation";

const blockPaths = new Set(blockNavigation.flatMap((group) => group.components));

const pageOf = (path: string) => (blockPaths.has(path) ? `/blocks/${basename(path)}` : `/${path}`);

const pagePaths = [
	...globSync("src/components/*/*.md").map((path) => pageOf(basename(dirname(path)))),
	...globSync("src/resources/*/*.md").map((path) => `/resources/${basename(dirname(path))}`),
	...globSync("docs/hooks/*/*.md").map((path) => pageOf(`hooks/${basename(dirname(path))}`)),
	...globSync("docs/fields/*/*.md").flatMap((path) => [
		`/fields/${basename(dirname(path))}`,
		...[...readFileSync(path, "utf8").matchAll(/<!-- props:(\w+):start -->/g)].map((match) => `/${match[1]}`),
	]),
];

export default {
	appDirectory: "docs",
	basename: process.env.BASE_PATH ?? "/",
	ssr: false,
	prerender: [
		"/",
		"/components",
		"/resources",
		"/adopting",
		"/fields",
		...pagePaths,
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
