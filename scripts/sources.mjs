// Hashes what each page draws from, so a run of the visual check skips the pages a change can't reach
import { createHash } from "node:crypto";
import { existsSync, globSync, readFileSync } from "node:fs";
import { basename, dirname, relative, resolve } from "node:path";
import { rolldown } from "rolldown";
import { appOf } from "./pages.mjs";

// What can change any page: every dependency, the build, the docs around a demo and the check itself
const shared = [
	"pnpm-lock.yaml",
	"vite.config.mts",
	"react-router.config.ts",
	"postcss.config.cjs",
	"docs/root.tsx",
	"docs/Shell.tsx",
	"docs/renderBlock.tsx",
	"docs/routes/component.tsx",
	"docs/routes/component.module.css",
	"scripts/visual.mjs",
	"scripts/pages.mjs",
	...globSync("public/*"),
];

// The provider and the theme around every demo, without the docs' own navigation: a file that exists only here, in the docs so the packages resolve
const provider = "docs/visual-provider.ts";
const providerCode = 'export { BlocksProvider, createFavoritesStore } from "mantine-blocks";';

const ownPackage = /^mantine-(blocks|saas-kit|admin-kit)(\/|$)/;

const demosOf = (markdown) => `${dirname(markdown)}/demos/index.ts`;

/** The files each entry needs, told apart by export, so importing one block from `mantine-blocks` doesn't count them all */
async function filesOf(entries) {
	const bundle = await rolldown({
		input: entries.map((entry) => resolve(entry)),
		external: (id) => !/^[./]/.test(id) && !ownPackage.test(id),
		tsconfig: "tsconfig.json",
		// A constant written into the file that reads it would hide the file it came from
		optimization: { inlineConst: false },
		plugins: [
			{
				name: "sources",
				resolveId: (id) => (id === resolve(provider) ? id : undefined),
				load(id) {
					if (id === resolve(provider)) {
						return { code: providerCode, moduleType: "ts" };
					}

					// Kept as a side effect, as a stylesheet is
					return id.endsWith(".css")
						? { code: "globalThis.css = 1; export default {};", moduleType: "js", moduleSideEffects: true }
						: undefined;
				},
			},
		],
	});
	const { output } = await bundle.generate({ format: "es" });

	await bundle.close();

	const chunks = new Map(output.filter(({ type }) => type === "chunk").map((chunk) => [chunk.fileName, chunk]));

	const collect = (name, seen) => {
		const chunk = chunks.get(name);

		if (chunk && !seen.has(name)) {
			seen.add(name);

			for (const next of [...chunk.imports, ...chunk.dynamicImports]) {
				collect(next, seen);
			}
		}

		return seen;
	};

	return new Map(
		[...chunks.values()]
			.filter((chunk) => chunk.isEntry)
			.map((chunk) => [
				relative(".", chunk.facadeModuleId),
				[...collect(chunk.fileName, new Set())]
					.flatMap((name) => chunks.get(name).moduleIds)
					.filter((id) => !id.startsWith("\0"))
					.map((id) => relative(".", id))
					.filter((file) => file !== provider),
			]),
	);
}

/** The entries a page draws, and the files whose text it shows. None for a page this doesn't know, which then always runs. */
function drawnBy(path, markdowns) {
	const app = appOf(path);

	if (app) {
		return { entries: [app.source], demos: "" };
	}

	const documenting = (name) => markdowns.find((file) => basename(dirname(file)) === name);
	const markdown = documenting(basename(path));

	if (!markdown) {
		return undefined;
	}

	const demos = [...readFileSync(markdown, "utf8").matchAll(/<!--\s*demo:([\w/-]+)\s*-->/g)].map(([, demo]) => demo);
	const others = demos
		.filter((demo) => demo.includes("/"))
		.map((demo) => documenting(demo.split("/")[0]))
		.filter(Boolean);

	return { entries: [markdown, ...others].map(demosOf).filter(existsSync), demos: demos.join() };
}

/** A hash per path of everything its screenshots depend on */
export async function hashSources(paths) {
	const markdowns = globSync(["packages/*/src/components/*/*.md", "docs/{fields,hooks}/*/*.md"]);
	const drawn = new Map(paths.map((path) => [path, drawnBy(path, markdowns)]).filter(([, page]) => page));
	const files = await filesOf([...new Set([provider, ...[...drawn.values()].flatMap(({ entries }) => entries)])]);

	const hashes = new Map();

	const hashOf = (file) => {
		if (!hashes.has(file)) {
			hashes.set(file, createHash("sha1").update(readFileSync(file)).digest("hex"));
		}

		return hashes.get(file);
	};

	return Object.fromEntries(
		[...drawn].map(([path, { entries, demos }]) => {
			const own = new Set([...shared, ...files.get(provider), ...entries.flatMap((entry) => files.get(entry))]);
			const lines = [...own].sort().map((file) => `${file} ${hashOf(file)}`);

			return [
				path,
				createHash("sha1")
					.update([demos, ...lines].join("\n"))
					.digest("hex"),
			];
		}),
	);
}
