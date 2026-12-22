// Flags the CSS modules that decide what the theme or Mantine should: a length, a font size, a container query off the theme's breakpoints, a selector into Mantine's classes
import { globSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { exempt, lengthsIn, migrated } from "./local-design.mjs";

// The theme's breakpoints, which PostCSS gives the CSS modules
const breakpoints = new Set(
	Object.values(createRequire(import.meta.url)("../postcss.config.cjs").plugins["postcss-simple-vars"].variables),
);
const atBreakpoints = (line) => /@container/.test(line) && lengthsIn(line).every((length) => breakpoints.has(length));

// A font size follows its parent or a variable, such as a text role's or the input's, but never picks a step of the scale
const followed =
	/^\s*(font-size|line-height)\s*:\s*(inherit|var\(--(?!mantine-(font-size|line-height)-(xs|sm|md|lg|xl)\))[\w-]+(,[^;]*)?\))\s*;/;

const files = globSync(migrated, { exclude: exempt }).filter((file) => file.endsWith(".css"));

// A comment `/* local-design: why */` lets the line after it through, or the whole rule that line opens
const marker = /\/\*\s*local-design:\s*\S/;

const checks = [
	{
		test: (line) => lengthsIn(line).length > 0 && !atBreakpoints(line),
		message: (line) => `length ${lengthsIn(line).join(", ")}`,
	},
	{
		test: (line) => /^\s*(font-size|line-height)\s*:/.test(line) && !followed.test(line),
		message: () => "font size or line height other than inherit or a variable, such as var(--mantine-font-size-detail)",
	},
	{
		test: (line) => /@container/.test(line) && !atBreakpoints(line),
		message: () => "container query off the theme's breakpoints",
	},
	{
		test: (line) => /\.mantine-|\bm_[0-9a-f]{6}|:global\(|\[class[*^$]?=/.test(line),
		message: () => "selector into Mantine's classes",
	},
];

const problems = files.flatMap((file) => {
	const lines = readFileSync(file, "utf8").split("\n");
	let depth = 0;
	let exemptBelow = Number.POSITIVE_INFINITY;

	return lines.flatMap((raw, index) => {
		const line = raw.replace(/\/\*.*?\*\//g, "");
		const marked = marker.test(lines[index - 1] ?? "") || marker.test(raw);

		if (marked && line.includes("{")) {
			exemptBelow = Math.min(exemptBelow, depth);
		}

		const exempt = marked || depth > exemptBelow;

		depth += (line.match(/\{/g) ?? []).length - (line.match(/\}/g) ?? []).length;

		if (depth <= exemptBelow) {
			exemptBelow = Number.POSITIVE_INFINITY;
		}

		return exempt
			? []
			: checks.filter(({ test }) => test(line)).map(({ message }) => `${file}:${index + 1}  ${message(line)}`);
	});
});

if (problems.length > 0) {
	console.error(
		`${problems.join("\n")}\n\n${problems.length} local design decisions: take them from the theme or Mantine, or say why in a /* local-design: … */ comment on the line before`,
	);
	process.exit(1);
}
