// Builds the package the way Mantine builds its own packages. Adapted from mantinedev/mantine scripts/build (MIT)
import { execFileSync } from "node:child_process";
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	renameSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { basename, join } from "node:path";
import { createGenerateScopedName } from "hash-css-selector";
import postcss from "postcss";
import postcssModules from "postcss-modules";
import { rolldown } from "rolldown";
import banner from "rollup-plugin-banner2";
import postcssPlugin from "rollup-plugin-postcss";
import { withoutUseClient } from "./use-client.mjs";

const require = createRequire(import.meta.url);
const layer = "mantine-blocks";

// Mantine's class hashing, under our own prefix: mb_xxxx, so no class can collide with Mantine's m_xxxx
const generateScopedName = createGenerateScopedName("mb");

const manifest = JSON.parse(readFileSync("package.json", "utf8"));
const externalPackages = [...Object.keys(manifest.peerDependencies ?? {}), ...Object.keys(manifest.dependencies ?? {})];
const isExternal = (id) => externalPackages.some((name) => id === name || id.startsWith(`${name}/`));

// The same PostCSS plugins as postcss.config.cjs, for the per-component files
const postcssConfig = require("../postcss.config.cjs");
const postcssPlugins = Object.entries(postcssConfig.plugins).map(([name, options]) => require(name)(options));

rmSync("dist", { recursive: true, force: true });

// Types
execFileSync("pnpm", ["exec", "tsc", "-p", "tsconfig.build.json"], { stdio: "inherit" });
copyFileSync("dist/lib/index.d.ts", "dist/lib/index.d.mts");

// JavaScript, and the CSS it imports
const bundle = await rolldown({
	input: "src/index.ts",
	external: isExternal,
	tsconfig: "tsconfig.json",
	moduleTypes: { ".css": "js" },
	plugins: [
		postcssPlugin({ extract: true, modules: { generateScopedName } }),
		banner((chunk) => {
			const name = chunk.fileName.replace(/\.(mjs|cjs)$/, "");
			return withoutUseClient.includes(name) ? undefined : "'use client';\n";
		}),
	],
});
const output = { preserveModules: true, preserveModulesRoot: "src", sourcemap: true };
// CopyableId.module.css compiles to CopyableId.module.mjs, as Mantine names it
const fileName = (extension) => (chunk) => `${chunk.name.replace(/\.css$/, "")}.${extension}`;
await bundle.write({ ...output, format: "es", dir: "dist/esm", entryFileNames: fileName("mjs") });
await bundle.write({ ...output, format: "cjs", dir: "dist/cjs", entryFileNames: fileName("cjs") });
await bundle.close();

if (existsSync("dist/esm/node_modules")) {
	throw new Error("A dependency was bundled into dist/esm/node_modules. Add it to peerDependencies or dependencies.");
}

// styles.css and styles.layer.css
renameSync("dist/esm/index.css", "dist/styles.css");
rmSync("dist/cjs/index.css", { force: true });
writeFileSync("dist/styles.layer.css", `@layer ${layer} {${readFileSync("dist/styles.css", "utf8")}}`);

// One CSS file per component, for apps that import only what they use
mkdirSync("dist/styles", { recursive: true });
const componentFolders = readdirSync("src/components", { withFileTypes: true }).filter((entry) => entry.isDirectory());
for (const folder of componentFolders) {
	const directory = join("src/components", folder.name);
	for (const file of readdirSync(directory).filter((name) => name.endsWith(".module.css"))) {
		const result = await postcss([
			...postcssPlugins,
			postcssModules({ generateScopedName, getJSON: () => {}, scopeBehaviour: "local" }),
		]).process(readFileSync(join(directory, file), "utf8"), { from: basename(file) });
		const name = file.replace(".module.css", ".css");
		writeFileSync(join("dist/styles", name), result.css);
		writeFileSync(join("dist/styles", name.replace(".css", ".layer.css")), `@layer ${layer} {${result.css}}`);
	}
}

console.log("built dist/");
