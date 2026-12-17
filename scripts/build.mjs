// Builds the package in the current directory the way Mantine builds its own packages. Adapted from mantinedev/mantine scripts/build (MIT)
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, join } from "node:path";
import babel from "@rolldown/plugin-babel";
import { reactCompilerPreset } from "@vitejs/plugin-react";
import { createGenerateScopedName } from "hash-css-selector";
import postcss from "postcss";
import postcssModules from "postcss-modules";
import { rolldown } from "rolldown";
import banner from "rollup-plugin-banner2";
import postcssPlugin from "rollup-plugin-postcss";
import { entriesOf, withoutUseClient } from "./use-client.mjs";

const require = createRequire(import.meta.url);
const requireFromPackage = createRequire(join(process.cwd(), "package.json"));
const entries = entriesOf();

const generateScopedName = createGenerateScopedName("mb");

const manifest = JSON.parse(readFileSync("package.json", "utf8"));
const layer = manifest.name;
const externalPackages = [...Object.keys(manifest.peerDependencies ?? {}), ...Object.keys(manifest.dependencies ?? {})];
const isExternal = (id) => externalPackages.some((name) => id === name || id.startsWith(`${name}/`));

const postcssConfig = require("../postcss.config.cjs");
const postcssPlugins = Object.entries(postcssConfig.plugins).map(([name, options]) => require(name)(options));

rmSync("dist", { recursive: true, force: true });

execFileSync("pnpm", ["exec", "tsc", "-p", "tsconfig.build.json"], { stdio: "inherit" });
for (const entry of entries) {
	copyFileSync(`dist/lib/${entry}.d.ts`, `dist/lib/${entry}.d.mts`);
}

const bundle = await rolldown({
	input: entries.map((entry) => `src/${entry}.ts`),
	external: isExternal,
	tsconfig: "tsconfig.build.json",
	moduleTypes: { ".css": "js" },
	plugins: [
		babel({ presets: [reactCompilerPreset({ panicThreshold: "all_errors" })] }),
		postcssPlugin({ extract: true, modules: { generateScopedName } }),
		banner((chunk) => {
			const name = chunk.fileName.replace(/\.(mjs|cjs)$/, "");
			return withoutUseClient(name, entries) ? undefined : "'use client';\n";
		}),
	],
});
const output = { preserveModules: true, preserveModulesRoot: "src" };
const fileName = (extension) => (chunk) => `${chunk.name.replace(/\.css$/, "")}.${extension}`;
await bundle.write({ ...output, format: "es", dir: "dist/esm", entryFileNames: fileName("mjs") });
await bundle.write({ ...output, format: "cjs", dir: "dist/cjs", entryFileNames: fileName("cjs") });
await bundle.close();

if (existsSync("dist/esm/node_modules")) {
	throw new Error("A dependency was bundled into dist/esm/node_modules. Add it to peerDependencies or dependencies.");
}

if (existsSync("dist/esm/index.css")) {
	const flowStyles = manifest.dependencies?.["@xyflow/react"]
		? readFileSync(requireFromPackage.resolve("@xyflow/react/base.css"), "utf8")
		: "";
	writeFileSync("dist/styles.css", flowStyles + readFileSync("dist/esm/index.css", "utf8"));
	rmSync("dist/esm/index.css");
	rmSync("dist/cjs/index.css", { force: true });
	writeFileSync("dist/styles.layer.css", `@layer ${layer} {${readFileSync("dist/styles.css", "utf8")}}`);
}

const allStyles = {
	"mantine-blocks": [
		"@mantine/core/styles.layer.css",
		"@mantine/charts/styles.layer.css",
		"@mantine/code-highlight/styles.layer.css",
		"@mantine/dates/styles.layer.css",
		"@mantine/dropzone/styles.layer.css",
		"@mantine/lightbox/styles.layer.css",
		"@mantine/notifications/styles.layer.css",
		"@mantine/spotlight/styles.layer.css",
		"mantine-datatable/styles.layer.css",
		"./styles.layer.css",
	],
	"mantine-saas-kit": ["mantine-blocks/all.layer.css", "./styles.layer.css"],
	"mantine-admin-kit": ["mantine-saas-kit/all.layer.css", "./styles.layer.css"],
}[manifest.name];
const imports = (paths) => paths.map((path) => `@import "${path}";\n`).join("");
writeFileSync("dist/all.layer.css", imports(allStyles));
writeFileSync("dist/all.css", imports(allStyles.map((path) => path.replace(/\.layer\.css$/, ".css"))));

mkdirSync("dist/styles", { recursive: true });
for (const file of [...globSync("src/components/*/*.module.css"), ...globSync("src/shared/*.module.css")]) {
	const result = await postcss([
		...postcssPlugins,
		postcssModules({ generateScopedName, getJSON: () => {}, scopeBehaviour: "local" }),
	]).process(readFileSync(file, "utf8"), { from: basename(file) });
	const name = basename(file).replace(".module.css", ".css");
	writeFileSync(join("dist/styles", name), result.css);
	writeFileSync(join("dist/styles", name.replace(".css", ".layer.css")), `@layer ${layer} {${result.css}}`);
}

console.log("built dist/");
