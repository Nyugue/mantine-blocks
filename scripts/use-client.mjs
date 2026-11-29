import { readFileSync } from "node:fs";

const { exports } = JSON.parse(readFileSync("package.json", "utf8"));

export const entries = Object.keys(exports)
	.filter((path) => exports[path].import)
	.map((path) => (path === "." ? "index" : `${path.slice(2)}/index`));

export const withoutUseClient = (name) => entries.includes(name) || name.startsWith("core/");
