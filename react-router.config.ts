import { globSync, readFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import type { Config } from "@react-router/dev/config";
import { blockNavigation } from "./docs/navigation";

const blockPaths = new Set(blockNavigation.flatMap((group) => group.components));

const pageOf = (path: string) => (blockPaths.has(path) ? `/blocks/${basename(path)}` : `/${path}`);

const pagePaths = [
	...globSync("packages/mantine-blocks/src/components/*/*.md").map((path) => pageOf(basename(dirname(path)))),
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
