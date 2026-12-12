import { readFileSync } from "node:fs";
import { join } from "node:path";

export function entriesOf(directory = ".") {
	const { exports } = JSON.parse(readFileSync(join(directory, "package.json"), "utf8"));
	return Object.keys(exports)
		.filter((path) => exports[path].import)
		.map((path) => (path === "." ? "index" : `${path.slice(2)}/index`));
}

export const withoutUseClient = (name, entries) => entries.includes(name) || name.startsWith("core/");
