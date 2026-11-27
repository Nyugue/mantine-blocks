// Generates each component's props table from its TypeScript props and JSDoc, with Mantine's own docgen
// (mantine-docgen-script, as mantinedev/mantine scripts/docgen uses it), and writes it into the component's
// docs page between <!-- props:start --> and <!-- props:end -->.
//
//   node scripts/docgen.mjs           update the tables
//   node scripts/docgen.mjs --check   fail if a table is out of date (used by pnpm verify)
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { generateDeclarations } from "mantine-docgen-script";

const check = process.argv.includes("--check");
const outputPath = "node_modules/.cache/docgen";
const start = "<!-- props:start -->";
const end = "<!-- props:end -->";

const components = readdirSync("src/components", { withFileTypes: true })
	.filter((entry) => entry.isDirectory())
	.map((entry) => ({ name: entry.name, directory: join("src/components", entry.name) }))
	.filter(({ name, directory }) => existsSync(join(directory, `${name}.tsx`)));

await generateDeclarations({
	tsConfigPath: "tsconfig.json",
	outputPath,
	componentsPaths: components.map(({ name, directory }) => join(directory, `${name}.tsx`)),
});

// Display names come out as "mantine-blocks/StatusBadge" or "StatusBadge"
const declarations = Object.fromEntries(
	Object.entries(JSON.parse(readFileSync(join(outputPath, "docgen.json"), "utf8"))).map(([name, declaration]) => [
		name.split("/").at(-1),
		declaration,
	]),
);

const cell = (text) => text.replace(/\s+/g, " ").replace(/\|/g, "\\|").trim();
const code = (text) => (text ? `\`${cell(text)}\`` : "");
const markdown = (html) => html.replace(/<code>(.*?)<\/code>/g, "`$1`");

/** A table padded the way Biome formats Markdown, so `pnpm check` and this script agree */
function table(header, rows) {
	const widths = header.map((title, column) => Math.max(title.length, 3, ...rows.map((row) => row[column].length)));
	const line = (cells) => `| ${cells.map((text, column) => text.padEnd(widths[column])).join(" | ")} |`;
	return [line(header), line(widths.map((width) => "-".repeat(width))), ...rows.map(line)].join("\n");
}

function propsTable(props) {
	const rows = Object.entries(props)
		.sort(([first], [second]) => first.localeCompare(second))
		.map(([name, prop]) => [
			code(name),
			code(prop.type?.name ?? ""),
			prop.required ? "required" : code(prop.defaultValue == null ? "" : String(prop.defaultValue)),
			cell(markdown(prop.description ?? "")),
		]);
	return table(["Prop", "Type", "Default", "Description"], rows);
}

const stale = [];
for (const { name, directory } of components) {
	const page = join(directory, `${name}.md`);
	const declaration = declarations[name];
	if (!existsSync(page) || !declaration) {
		stale.push(`${name}: ${existsSync(page) ? "no docgen output" : `${page} is missing`}`);
		continue;
	}
	const content = readFileSync(page, "utf8");
	const from = content.indexOf(start);
	const to = content.indexOf(end);
	if (from === -1 || to === -1) {
		stale.push(`${page}: add ${start} and ${end} where the props table goes`);
		continue;
	}
	const generated = `${start}\n\n<!-- Generated from ${name}.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->\n\n${propsTable(declaration.props)}\n\n${end}`;
	const updated = content.slice(0, from) + generated + content.slice(to + end.length);
	if (updated === content) continue;
	if (check) {
		stale.push(`${page}: props table is out of date, run node scripts/docgen.mjs`);
	} else {
		writeFileSync(page, updated);
		console.log(`updated ${page}`);
	}
}

if (stale.length) {
	console.error(stale.join("\n"));
	process.exit(1);
}
