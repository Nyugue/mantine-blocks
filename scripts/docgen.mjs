import { execFileSync } from "node:child_process";
import { existsSync, globSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join } from "node:path";
import { generateDeclarations } from "mantine-docgen-script";
import { entriesOf } from "./use-client.mjs";

const check = process.argv.includes("--check");
const stage = process.argv.includes("--stage");
const outputPath = "node_modules/.cache/docgen";
const blocks = "packages/mantine-blocks";

const roots = [
	{ root: join(blocks, "src/components"), prefix: "" },
	{ root: "packages/mantine-saas-kit/src/components", prefix: "" },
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
	for (const [name, declaration] of Object.entries(JSON.parse(readFileSync(join(output, "docgen.json"), "utf8")))) {
		declarations[prefix + name.split("/").at(-1)] = declaration;
	}
}

const cell = (text) => text.replace(/\s+/g, " ").replace(/\|/g, "\\|").trim();
const code = (text) => {
	if (!text) {
		return "";
	}
	if (!text.includes("`")) {
		return `\`${cell(text)}\``;
	}
	const padding = /^`|`$/.test(text) ? " " : "";
	return `\`\`${padding}${cell(text)}${padding}\`\``;
};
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
	if (rows.length === 0) {
		return "It takes no props.";
	}
	return table(["Prop", "Type", "Default", "Description"], rows);
}

const stale = [];
const written = [];

function writeBetween(page, marker, source, generated) {
	const start = `<!-- ${marker}:start -->`;
	const end = `<!-- ${marker}:end -->`;
	const content = readFileSync(page, "utf8");
	const from = content.indexOf(start);
	const to = content.indexOf(end);
	if (from === -1 || to === -1) {
		stale.push(`${page}: add ${start} and ${end} where the generated tables go`);
		return;
	}
	const updated = `${content.slice(0, from)}${start}\n\n<!-- Generated from ${source} by scripts/docgen.mjs: edit the JSDoc, not this table -->\n\n${generated}\n\n${end}${content.slice(to + end.length)}`;
	if (updated === content) {
		return;
	}
	if (check) {
		stale.push(`${page}: ${marker} table is out of date, run pnpm docgen`);
	} else {
		writeFileSync(page, updated);
		written.push(page);
		console.log(`updated ${page}`);
	}
}

const typePages = new Map(
	globSync("docs/fields/*/*.md").flatMap((page) =>
		[...readFileSync(page, "utf8").matchAll(/<!-- props:(\w+):start -->/g)].map((match) => [match[1], page]),
	),
);

for (const { name, key, directory } of components) {
	const own = join(directory, `${name}.md`);
	const page = existsSync(own) ? own : typePages.get(name);
	const declaration = declarations[key];
	if (!page || !declaration) {
		stale.push(`${name}: ${page ? "no docgen output" : `${own} is missing, and no field type page has its props`}`);
		continue;
	}
	writeBetween(page, page === own ? "props" : `props:${name}`, `${name}.tsx`, propsTable(declaration.props));
}

const textProp =
	/(label|labels|text|title|message|placeholder|hint|description|consequence|error|warning|reason|group|separator)$/i;

writeBetween(
	"docs/translating.md",
	"text-props",
	"the blocks' props",
	table(
		["Component", "Prop", "Default"],
		components.flatMap(({ name, key }) =>
			Object.entries(declarations[key]?.props ?? {})
				.filter(([prop, { defaultValue }]) => defaultValue != null && textProp.test(prop))
				.sort(([first], [second]) => first.localeCompare(second))
				.map(([prop, { defaultValue }]) => [code(name), code(prop), code(String(defaultValue))]),
		),
	),
);

const hookPages = [
	...globSync("docs/hooks/*/*.md")
		.filter((page) => basename(page, ".md") === basename(dirname(page)))
		.map((page) => ({ page, name: basename(page, ".md"), marker: "api" })),
	...globSync(`${blocks}/src/components/*/*.md`).flatMap((page) =>
		[...readFileSync(page, "utf8").matchAll(/<!-- api:(\w+):start -->/g)].map((match) => ({
			page,
			name: match[1],
			marker: `api:${match[1]}`,
		})),
	),
];

if (hookPages.length > 0) {
	const fromDocgen = createRequire(createRequire(import.meta.url).resolve("mantine-docgen-script"));
	const ts = createRequire(fromDocgen.resolve("react-docgen-typescript"))("typescript");
	const { config } = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
	const { options } = ts.parseJsonConfigFileContent(config, ts.sys, ".");
	const entryFiles = entriesOf(blocks).map((entry) => join(blocks, "src", `${entry}.ts`));
	const program = ts.createProgram(entryFiles, options);
	const checker = program.getTypeChecker();
	const exported = new Map();
	for (const file of entryFiles) {
		const module = checker.getSymbolAtLocation(program.getSourceFile(file));
		for (const symbol of module ? checker.getExportsOfModule(module) : []) {
			const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
			if (!exported.has(symbol.name)) {
				exported.set(symbol.name, target);
			}
		}
	}

	const typeText = (type, at) =>
		checker.typeToString(type, at, ts.TypeFormatFlags.NoTruncation).replace(/import\("[^"]*"\)\./g, "");
	const declaredType = (symbol, at) => {
		const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
		return declaration?.type ? declaration.type.getText() : typeText(checker.getTypeOfSymbolAtLocation(symbol, at), at);
	};
	const docs = (symbol) => cell(markdown(ts.displayPartsToString(symbol.getDocumentationComment(checker))));
	const defaultTag = (symbol) =>
		ts.displayPartsToString(symbol.getJsDocTags(checker).find((tag) => tag.name === "default")?.text ?? []);
	const optionsLike = (parameter, type) =>
		ts.isObjectBindingPattern(parameter.name) ||
		(parameter.name.getText() === "options" && type.getCallSignatures().length === 0);

	function parameterRows(declaration) {
		return declaration.parameters.flatMap((parameter) => {
			const name = ts.isIdentifier(parameter.name) ? parameter.name.text : "options";
			const optional = Boolean(parameter.questionToken || parameter.initializer);
			const type = checker.getNonNullableType(checker.getTypeAtLocation(parameter));
			const element = checker.isArrayType(type) ? checker.getTypeArguments(type)[0] : undefined;
			const elementInterface = element?.isClassOrInterface() ? element : undefined;
			const expanded = optionsLike(parameter, type) ? type : elementInterface;
			if (!expanded) {
				const own = parameter.initializer?.getText();
				const symbol = checker.getSymbolAtLocation(parameter.name);
				return [
					[
						code(name),
						code(parameter.type?.getText() ?? typeText(type, parameter)),
						optional ? code(own ?? "") : "required",
						symbol ? docs(symbol) : "",
					],
				];
			}
			const prefix = expanded === element ? `${name}[].` : `${name}.`;
			return checker.getPropertiesOfType(expanded).map((property) => {
				const binding = ts.isObjectBindingPattern(parameter.name)
					? parameter.name.elements.find((item) => (item.propertyName ?? item.name).getText() === property.name)
					: undefined;
				const fallback = binding?.initializer?.getText() ?? defaultTag(property);
				return [
					code(prefix + property.name),
					code(declaredType(property, parameter)),
					property.flags & ts.SymbolFlags.Optional ? code(fallback) : "required",
					docs(property),
				];
			});
		});
	}

	function returns(declaration, signature) {
		const type = checker.getReturnTypeOfSignature(signature);
		if (type.flags & ts.TypeFlags.Void) {
			return "It returns nothing.";
		}
		if (checker.isTupleType(type)) {
			return table(
				["Item", "Type"],
				checker.getTypeArguments(type).map((item, index) => [code(`[${index}]`), code(typeText(item, declaration))]),
			);
		}
		const properties = checker.getPropertiesOfType(type);
		if (type.getCallSignatures().length > 0 || properties.length === 0 || checker.isArrayType(type)) {
			return `It returns ${code(declaration.type?.getText() ?? typeText(type, declaration))}.`;
		}
		return table(
			["Field", "Type", "Description"],
			properties.map((property) => [code(property.name), code(declaredType(property, declaration)), docs(property)]),
		);
	}

	// The props a block passes to a library's component, from that library's own JSDoc
	const inheritedPages = globSync(`${blocks}/src/components/*/*.md`).flatMap((page) =>
		[...readFileSync(page, "utf8").matchAll(/<!-- inherited:(\w+):([\w@/-]+):start -->/g)].map((match) => ({
			page,
			name: match[1],
			library: match[2],
		})),
	);

	for (const { page, name, library } of inheritedPages) {
		const symbol = exported.get(name);
		const at = symbol?.declarations?.[0];
		if (!symbol || !at) {
			stale.push(`${page}: no entry point exports a type named ${name}`);
			continue;
		}
		const type = checker.getDeclaredTypeOfSymbol(symbol);
		// A union's variants declare the props they exclude as `never`, so a prop's type is its first real one
		const theirType = (property) =>
			property.declarations
				?.map((declaration) => declaration.type?.getText())
				.find((text) => text && text !== "never") ?? typeText(checker.getTypeOfSymbolAtLocation(property, at), at);
		const rows = checker
			.getPropertiesOfType(type)
			.filter((property) =>
				property.declarations?.some((declaration) =>
					declaration.getSourceFile().fileName.includes(`/node_modules/${library}/`),
				),
			)
			.sort((first, second) => first.name.localeCompare(second.name))
			.map((property) => [
				code(property.name),
				code(theirType(property)),
				code(defaultTag(property)),
				docs(property).replaceAll("```", "``"),
			]);
		writeBetween(
			page,
			`inherited:${name}:${library}`,
			`${library}'s types`,
			table(["Prop", "Type", "Default", "Description"], rows),
		);
	}

	for (const { page, name, marker } of hookPages) {
		const declaration = exported.get(name)?.declarations?.find(ts.isFunctionDeclaration);
		if (!declaration) {
			stale.push(`${page}: no entry point exports a function named ${name}`);
			continue;
		}
		const signature = checker.getSignatureFromDeclaration(declaration);
		const rows = parameterRows(declaration);
		const parameters =
			rows.length === 0 ? "It takes no parameters." : table(["Parameter", "Type", "Default", "Description"], rows);
		writeBetween(
			page,
			marker,
			basename(declaration.getSourceFile().fileName),
			marker === "api"
				? `### Parameters\n\n${parameters}\n\n### Returns\n\n${returns(declaration, signature)}`
				: `### ${name}\n\n#### Parameters\n\n${parameters}\n\n#### Returns\n\n${returns(declaration, signature)}`,
		);
	}
}

const mantine = /"@mantine\/core": (\S+)/.exec(readFileSync("pnpm-workspace.yaml", "utf8"))[1];
for (const page of globSync("docs/*.md")) {
	const content = readFileSync(page, "utf8");
	const updated = content.replace(/^pnpm add .*$/gm, (line) =>
		line.replace(/(@mantine\/(?:core|hooks))(@\S+)?/g, `$1@${mantine}`),
	);
	if (updated === content) {
		continue;
	}
	if (check) {
		stale.push(`${page}: Mantine's version in pnpm add is out of date, run pnpm docgen`);
	} else {
		writeFileSync(page, updated);
		written.push(page);
		console.log(`updated ${page}`);
	}
}

if (stage && written.length) {
	execFileSync("git", ["add", ...written]);
}

if (stale.length) {
	console.error(stale.join("\n"));
	process.exit(1);
}
