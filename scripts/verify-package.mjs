import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { withoutUseClient } from "./use-client.mjs";

const manifest = JSON.parse(readFileSync("package.json", "utf8"));
const problems = [];

// Every target in the exports map exists; the styles/* pattern has files behind it
const targets = (value) => (typeof value === "string" ? [value] : Object.values(value).flatMap(targets));
for (const [path, target] of Object.entries(manifest.exports)) {
	for (const file of targets(target)) {
		const exists = file.includes("*") ? readdirSync(file.slice(0, file.indexOf("*"))).length > 0 : existsSync(file);
		if (!exists) problems.push(`${path}: ${file} is missing`);
	}
}

// ESM and CommonJS entries load and export the same names
const esm = Object.keys(await import(join(process.cwd(), manifest.exports["."].import.default))).sort();
const cjs = Object.keys(
	createRequire(import.meta.url)(join(process.cwd(), manifest.exports["."].require.default)),
).sort();
if (esm.join() !== cjs.join()) problems.push(`ESM exports ${esm} but CommonJS exports ${cjs}`);

// "use client" on every module except the listed ones, which must not have it
const walk = (directory) =>
	readdirSync(directory, { withFileTypes: true }).flatMap((item) =>
		item.isDirectory() ? walk(join(directory, item.name)) : [join(directory, item.name)],
	);
for (const [directory, extension] of [
	["dist/esm", ".mjs"],
	["dist/cjs", ".cjs"],
]) {
	for (const file of walk(directory).filter((name) => name.endsWith(extension))) {
		const name = file.slice(directory.length + 1, -extension.length);
		const isClient = /^["']use client["'];/.test(readFileSync(file, "utf8"));
		if (withoutUseClient.includes(name) === isClient) {
			problems.push(`${file} ${isClient ? "has" : "lacks"} "use client"`);
		}
	}
}
if (existsSync("dist/esm/node_modules")) problems.push("dependencies were bundled into dist/esm/node_modules");

// styles.layer.css wraps styles.css, and each component's own file uses the same class names
const styles = readFileSync("dist/styles.css", "utf8");
if (readFileSync("dist/styles.layer.css", "utf8") !== `@layer mantine-blocks {${styles}}`) {
	problems.push("styles.layer.css is not styles.css inside @layer mantine-blocks");
}
for (const folder of readdirSync("src/components")) {
	for (const file of readdirSync(join("src/components", folder)).filter((name) => name.endsWith(".module.css"))) {
		const name = file.replace(".module.css", "");
		const own = `dist/styles/${name}.css`;
		if (!existsSync(own) || !existsSync(`dist/styles/${name}.layer.css`)) {
			problems.push(`${name} has no stylesheet of its own in dist/styles`);
			continue;
		}
		for (const className of readFileSync(own, "utf8").match(/\.mb_[0-9a-f]+/g) ?? []) {
			if (!styles.includes(className)) problems.push(`${own} uses ${className}, which styles.css lacks`);
		}
	}
}

console.log(`exports: ${esm.join(", ")}`);
if (problems.length) {
	console.error(problems.join("\n"));
	process.exit(1);
}
console.log("package looks right");
