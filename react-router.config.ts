import { globSync, readFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import type { Config } from "@react-router/dev/config";
import { blockNavigation, saasKitNavigation } from "./docs/navigation";

const blockPaths = new Set(blockNavigation.flatMap((group) => group.components));

const saasKitPaths = new Set(saasKitNavigation.flatMap((group) => group.components));

function pageOf(path: string) {
	if (blockPaths.has(path)) {
		return `/blocks/${basename(path)}`;
	}

	return saasKitPaths.has(path) ? `/saas-kit/${basename(path)}` : `/${path}`;
}

const pagePaths = [
	...globSync("packages/mantine-blocks/src/components/*/*.md").map((path) => pageOf(basename(dirname(path)))),
	...globSync("packages/mantine-saas-kit/src/components/*/*.md").map((path) => pageOf(basename(dirname(path)))),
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
		"/blocks",
		"/admin-kit",
		"/saas-kit",
		"/components",
		"/adopting",
		"/translating",
		"/fields",
		...pagePaths,
		"/examples/ecommerce",
		"/examples/ecommerce/orders",
		"/examples/ecommerce/products",
		"/examples/ecommerce/categories",
		"/examples/ecommerce/customers",
		"/examples/ecommerce/reviews",
		"/llms.txt",
		"/llms-full.txt",
	],
	future: { unstable_optimizeDeps: true },
} satisfies Config;
