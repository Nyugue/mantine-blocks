import { existsSync, globSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, join } from "node:path";
import { entriesOf, withoutUseClient } from "./use-client.mjs";

const manifest = JSON.parse(readFileSync("package.json", "utf8"));
const entries = entriesOf();
const problems = [];

const targets = (value) => (typeof value === "string" ? [value] : Object.values(value).flatMap(targets));
for (const [path, target] of Object.entries(manifest.exports)) {
	for (const file of targets(target)) {
		const exists = file.includes("*") ? readdirSync(file.slice(0, file.indexOf("*"))).length > 0 : existsSync(file);
		if (!exists) {
			problems.push(`${path}: ${file} is missing`);
		}
	}
}

const exported = {};
for (const entry of Object.keys(manifest.exports).filter((path) => manifest.exports[path].import)) {
	const esm = Object.keys(await import(join(process.cwd(), manifest.exports[entry].import.default))).sort();
	const cjs = Object.keys(
		createRequire(import.meta.url)(join(process.cwd(), manifest.exports[entry].require.default)),
	).sort();

	if (esm.join() !== cjs.join()) {
		problems.push(`${entry}: ESM exports ${esm} but CommonJS exports ${cjs}`);
	}

	exported[entry] = esm;
}

for (const [directory, extension] of [
	["dist/esm", ".mjs"],
	["dist/cjs", ".cjs"],
]) {
	for (const file of globSync(`${directory}/**/*${extension}`)) {
		const name = file.slice(directory.length + 1, -extension.length);
		const isClient = /^["']use client["'];/.test(readFileSync(file, "utf8"));
		if (withoutUseClient(name, entries) === isClient) {
			problems.push(`${file} ${isClient ? "has" : "lacks"} "use client"`);
		}
	}
}

const styles = existsSync("dist/styles.css") ? readFileSync("dist/styles.css", "utf8") : "";
if (styles && readFileSync("dist/styles.layer.css", "utf8") !== `@layer ${manifest.name} {${styles}}`) {
	problems.push(`styles.layer.css is not styles.css inside @layer ${manifest.name}`);
}
const packageOf = (path) =>
	path
		.split("/")
		.slice(0, path.startsWith("@") ? 2 : 1)
		.join("/");
const layered = [...readFileSync("dist/all.layer.css", "utf8").matchAll(/@import "([^"]+)";/g)].map(([, path]) => path);
for (const path of layered) {
	const name = packageOf(path);
	if (!path.startsWith(".") && !(name in manifest.peerDependencies) && !(name in manifest.dependencies)) {
		problems.push(`all.layer.css imports ${name}, which is neither a peer nor a dependency`);
	}
}
const unlayered = layered.map((path) => `@import "${path.replace(/\.layer\.css$/, ".css")}";\n`).join("");
if (readFileSync("dist/all.css", "utf8") !== unlayered) {
	problems.push("all.css doesn't import what all.layer.css does, without layers");
}

for (const file of [...globSync("src/components/*/*.module.css"), ...globSync("src/shared/*.module.css")]) {
	const name = basename(file, ".module.css");
	const own = `dist/styles/${name}.css`;
	if (!existsSync(own) || !existsSync(`dist/styles/${name}.layer.css`)) {
		problems.push(`${name} has no stylesheet of its own in dist/styles`);
		continue;
	}
	for (const className of readFileSync(own, "utf8").match(/\.mb_[0-9a-f]+/g) ?? []) {
		if (!styles.includes(className)) {
			problems.push(`${own} uses ${className}, which styles.css lacks`);
		}
	}
}

for (const file of globSync("dist/esm/components/*/*.mjs")) {
	const name = basename(file, ".mjs");
	if (file.endsWith(`/${name}/${name}.mjs`) && !readFileSync(file, "utf8").includes("react/compiler-runtime")) {
		problems.push(`${name} isn't compiled by the React Compiler: start its render function with "use memo"`);
	}
}

for (const [entry, names] of Object.entries(exported)) {
	console.log(`${entry} exports: ${names.join(", ")}`);
}
if (problems.length) {
	console.error(problems.join("\n"));
	process.exit(1);
}
console.log("package looks right");
