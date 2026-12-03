import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { generateDeclarations } from "mantine-docgen-script";

const check = process.argv.includes("--check");
const stage = process.argv.includes("--stage");
const outputPath = "node_modules/.cache/docgen";
const start = "<!-- props:start -->";
const end = "<!-- props:end -->";

const roots = [
	{ root: "src/components", prefix: "" },
	{ root: "src/refine", prefix: "refine/" },
].map(({ root, prefix }) => ({
	root,
	prefix,
	components: readdirSync(root, { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.map((entry) => ({ name: entry.name, key: prefix + entry.name, directory: join(root, entry.name) }))
		.filter(({ name, directory }) => existsSync(join(directory, `${name}.tsx`))),
}));

const components = roots.flatMap((entry) => entry.components);

const declarations = {};
for (const { root, prefix, components } of roots) {
	const output = join(outputPath, root);
	await generateDeclarations({
		tsConfigPath: "tsconfig.json",
		outputPath: output,
		componentsPaths: components.map(({ name, directory }) => join(directory, `${name}.tsx`)),
	});
	for (const [name, declaration] of Object.entries(JSON.parse(readFileSync(join(output, "docgen.json"), "utf8"))))
		declarations[prefix + name.split("/").at(-1)] = declaration;
}

const cell = (text) => text.replace(/\s+/g, " ").replace(/\|/g, "\\|").trim();
const code = (text) => (!text ? "" : text.includes("`") ? `\`\` ${cell(text)} \`\`` : `\`${cell(text)}\``);
const markdown = (html) => html.replace(/<code>(.*?)<\/code>/g, "`$1`");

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
	if (rows.length === 0) return "It takes no props.";
	return table(["Prop", "Type", "Default", "Description"], rows);
}

const stale = [];
const written = [];
for (const { name, key, directory } of components) {
	const page = join(directory, `${name}.md`);
	const declaration = declarations[key];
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
		stale.push(`${page}: props table is out of date, run pnpm docgen`);
	} else {
		writeFileSync(page, updated);
		written.push(page);
		console.log(`updated ${page}`);
	}
}

if (stage && written.length) execFileSync("git", ["add", ...written]);

if (stale.length) {
	console.error(stale.join("\n"));
	process.exit(1);
}
