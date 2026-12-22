import type { MantineDemo } from "@mantinex/demo";
import { Marked, Renderer, type Token, type Tokens } from "marked";
import { blockNavigation, examples, fieldNavigation, navigation, saasExamples, saasKitNavigation } from "./navigation";

const markdownFiles = import.meta.glob<string>(
	[
		"../packages/mantine-blocks/src/components/*/*.md",
		"../packages/mantine-saas-kit/src/components/*/*.md",
		"./hooks/*/*.md",
		"./fields/*/*.md",
	],
	{
		query: "?raw",
		import: "default",
		eager: true,
	},
);

const demoModules = import.meta.glob<Record<string, MantineDemo>>(
	[
		"../packages/mantine-blocks/src/components/*/demos/index.ts",
		"../packages/mantine-saas-kit/src/components/*/demos/index.ts",
		"./hooks/*/demos/index.ts",
		"./fields/*/demos/index.ts",
	],
	{ eager: true },
);

export interface DocsPage {
	name: string;
	path: string;
	to: string;
	description: string;
	markdown: string;
	demos: Record<string, MantineDemo>;
}

export type Block =
	| { type: "html"; html: string }
	| { type: "code"; code: string; language: string }
	| { type: "demo"; name: string; data: MantineDemo | undefined };

const descriptionPattern = /^<!--\s*description:\s*(.*?)\s*-->$/m;

const demoPattern = /^<!--\s*demo:([\w/-]+)\s*-->$/;

export const siteDescription =
	"Ready-made React 19 and Mantine 10 components to quickly bootstrap modern and coherent internal apps";

const movedPattern = /<!--\s*props:(\w+):start\s*-->/g;

const ownTabs = ["Props", "API", "Styles API"];

const headingIds = new WeakMap<Token, string>();

const markdown = new Marked({
	gfm: true,
	renderer: {
		heading(token) {
			const id = headingIds.get(token);

			return `<h${token.depth}${id ? ` id="${id}" data-toc` : ""}>${this.parser.parseInline(token.tokens)}</h${token.depth}>\n`;
		},
		table(token) {
			// Focusable, since it scrolls on its own when wider than a phone
			return Renderer.prototype.table.call(this, token).replace("<table>", '<table tabindex="0">');
		},
		link({ href, title, tokens }) {
			const page = !/^([a-z]+:|#|\/)/i.test(href);

			return `<a href="${page ? import.meta.env.BASE_URL + href : href}"${title ? ` title="${title}"` : ""}>${this.parser.parseInline(tokens)}</a>`;
		},
	},
});

const tocHeadings = (tokens: Token[]) =>
	tokens.filter((token): token is Tokens.Heading => token.type === "heading" && token.depth <= 3);

const slugOf = (text: string) =>
	text
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "") || "section";

function addHeadingIds(headings: Tokens.Heading[]) {
	const slugs = new Map<string, number>();

	for (const heading of headings) {
		const slug = slugOf(heading.text);
		const count = slugs.get(slug) ?? 0;

		slugs.set(slug, count + 1);
		headingIds.set(heading, count === 0 ? slug : `${slug}-${count}`);
	}
}

function findDemo(demo: string, demos: Record<string, MantineDemo>) {
	const [component, name] = demo.split("/");

	return name
		? (demoModules[`../packages/mantine-blocks/src/components/${component}/demos/index.ts`] ??
				demoModules[`../packages/mantine-saas-kit/src/components/${component}/demos/index.ts`])?.[name]
		: demos[demo];
}

function toBlocks(tokens: Token[], demos: Record<string, MantineDemo>) {
	const blocks: Block[] = [];

	let prose: Token[] = [];

	const addProse = () => {
		if (prose.length > 0) {
			blocks.push({ type: "html", html: markdown.parser(prose) });
		}

		prose = [];
	};

	for (const token of tokens) {
		const demo = token.type === "html" ? token.raw.trim().match(demoPattern)?.[1] : undefined;

		if (demo !== undefined) {
			addProse();
			blocks.push({ type: "demo", name: demo, data: findDemo(demo, demos) });
		} else if (token.type === "code") {
			addProse();
			blocks.push({ type: "code", code: token.text, language: token.lang || "tsx" });
		} else {
			prose.push(token);
		}
	}

	addProse();

	return blocks;
}

export function markdownBlocks(source: string) {
	const tokens = markdown.lexer(source);

	addHeadingIds(tocHeadings(tokens));

	return toBlocks(tokens, {});
}

function demoCode(demo: MantineDemo | undefined) {
	if (!demo || !("code" in demo) || !demo.code) {
		return "";
	}

	const state =
		demo.type === "configurator"
			? Object.fromEntries(demo.controls.map((control) => [control.prop, control.initialValue]))
			: {};
	const files = Array.isArray(demo.code) ? demo.code : [{ code: demo.code, language: "tsx" }];

	return files
		.map(
			({ code, language }) =>
				`\`\`\`${language ?? "tsx"}\n${(typeof code === "function" ? code(state) : code).trim()}\n\`\`\``,
		)
		.join("\n\n");
}

const pageLink = /\]\((?![a-z]+:|#|\/)([^)]*)\)/gi;

export function plainMarkdown({ markdown: source, demos }: Pick<DocsPage, "markdown" | "demos">) {
	return source
		.replace(new RegExp(demoPattern.source, "gm"), (_, demo: string) => demoCode(findDemo(demo, demos)))
		.replace(descriptionPattern, "> $1")
		.replace(/^<!--[\s\S]*?-->\n*/gm, "")
		.split(/(^```[\s\S]*?^```$)/m)
		.map((part, index) =>
			index % 2 === 1
				? part
				: part.replace(pageLink, (_, href: string) => `](${import.meta.env.BASE_URL}${href === "." ? "" : href})`),
		)
		.join("")
		.trim();
}

export function pageContent(page: DocsPage) {
	const intro: Token[] = [];

	const sections: { heading: string; tokens: Token[] }[] = [];

	for (const token of markdown.lexer(page.markdown)) {
		if (token.type === "html" && descriptionPattern.test(token.raw.trim())) {
			continue;
		}

		if (token.type === "heading" && token.depth === 1) {
			continue;
		}

		if (token.type === "heading" && token.depth === 2) {
			sections.push({ heading: token.text, tokens: [token] });
		} else {
			(sections.at(-1)?.tokens ?? intro).push(token);
		}
	}

	const tabs = [
		{
			label: "Documentation",
			sections: sections.filter((section) => !ownTabs.includes(section.heading)).map((section) => section.tokens),
		},
		...ownTabs.map((label) => ({
			label,
			sections: sections.filter((section) => section.heading === label).map((section) => section.tokens.slice(1)),
		})),
	]
		.filter((tab) => tab.sections.flat().some((token) => token.type !== "space"))
		.map((tab) => {
			const headings = tocHeadings(tab.sections.flat());

			addHeadingIds(headings);

			return {
				label: tab.label,
				sections: tab.sections.map((tokens) => toBlocks(tokens, page.demos)),
				withToc: headings.length > 0,
			};
		});

	return { intro: toBlocks(intro, page.demos), tabs };
}

const blockPaths = new Set(blockNavigation.flatMap((group) => group.components));

const saasKitPaths = new Set(saasKitNavigation.flatMap((group) => group.components));

function pageOf(path: string, name: string) {
	if (blockPaths.has(path)) {
		return `/blocks/${name}`;
	}

	return saasKitPaths.has(path) ? `/saas-kit/${name}` : `/${path}`;
}

const allPages = Object.entries(markdownFiles)
	.map(([file, source]) => {
		const [entry, name = file] = file.split("/").slice(-3, -1);
		const path = entry === "components" ? name : `${entry}/${name}`;

		return {
			name: source.match(/^# (.+)$/m)?.[1] ?? name,
			path,
			to: pageOf(path, name),
			description: source.match(descriptionPattern)?.[1] ?? "",
			markdown: source,
			demos: demoModules[file.replace(/[^/]+\.md$/, "demos/index.ts")] ?? {},
		};
	})
	.sort((first, second) => first.path.localeCompare(second.path));

const listed = new Set(
	[...navigation, ...blockNavigation, ...fieldNavigation, ...saasKitNavigation].flatMap((group) => group.components),
);

const groupsOf = (groups: { label: string; components: string[] }[]) =>
	groups.map(({ label, components }) => ({
		label,
		pages: components.flatMap((path) => allPages.filter((page) => page.path === path)),
	}));

const sectionsOf = (groups: { label: string; pages: DocsPage[] }[]) =>
	groups.map(({ label, pages }) => ({
		label,
		links: pages.map(({ name, to, description }) => ({ name, description, to })),
	}));

export const groups = [
	...groupsOf(navigation),
	{ label: "Other", pages: allPages.filter((page) => !page.path.includes("/") && !listed.has(page.path)) },
].filter((group) => group.pages.length > 0);

export const fieldGroups = groupsOf(fieldNavigation);

export const blockGroups = groupsOf(blockNavigation);

export const saasKitGroups = groupsOf(saasKitNavigation);

export interface DocsTab {
	label: string;
	to: string;
	sections: { label?: string; links: { name: string; description: string; to: string }[] }[];
}

const blocksTab: DocsTab = {
	label: "Blocks",
	to: "/blocks",
	sections: [
		{
			links: [
				{ name: "Getting started", description: "Install the blocks and set up their provider", to: "/blocks" },
				{ name: "Components", description: "Every component, with a preview", to: "/components" },
				{ name: "Adopt in an existing app", description: "Move an app to the blocks step by step", to: "/adopting" },
			],
		},
		...sectionsOf(blockGroups),
		...sectionsOf(groups),
	],
};

export const tabs: DocsTab[] = [
	{
		label: "Foundations",
		to: "/",
		sections: [
			{
				links: [
					{ name: "Getting started", description: "The packages, and the theme and settings they share", to: "/" },
					{ name: "Fields", description: "The fields filters, tables and forms read, and their types", to: "/fields" },
					{
						name: "Translate the blocks",
						description: "Every text prop with its default, and how to pass your translations",
						to: "/translating",
					},
				],
			},
			...sectionsOf(fieldGroups),
		],
	},
	blocksTab,
	{
		label: "SaaS kit",
		to: "/saas-kit",
		sections: [
			{
				links: [
					{
						name: "Getting started",
						description: "Common SaaS components for simple, modern and coherent experience",
						to: "/saas-kit",
					},
				],
			},
			{ label: "Examples", links: saasExamples },
			...sectionsOf(saasKitGroups),
		],
	},
	{
		label: "Admin kit",
		to: "/admin-kit",
		sections: [
			{
				links: [
					{
						name: "Getting started",
						description: "Build an admin panel from your resources, on ra-core",
						to: "/admin-kit",
					},
				],
			},
			{ label: "Examples", links: examples },
		],
	},
];

export function tabOf(pathname: string) {
	const path = pathname.replace(/(.)\/$/, "$1");

	return (
		tabs.find((tab) => tab.sections.some((section) => section.links.some((link) => link.to === path))) ?? blocksTab
	);
}

const pages = [...groups, ...blockGroups, ...fieldGroups, ...saasKitGroups].flatMap((group) => group.pages);

export function findPage(to: string) {
	return pages.find((page) => page.to === to);
}

const sectionOf = (source: string, component: string) =>
	slugOf([...source.slice(0, source.indexOf(`import { ${component} }`)).matchAll(/^#{2,3} (.+)$/gm)].at(-1)?.[1] ?? "");

const movedPages = new Map<string, string>([
	...allPages
		.filter((page) => page.path.startsWith("fields/"))
		.flatMap((page) =>
			[...page.markdown.matchAll(movedPattern)].map(
				(match) => [`/${match[1]}`, `${page.to}#${sectionOf(page.markdown, match[1] ?? "")}`] as const,
			),
		),
	...allPages.filter((page) => page.to !== `/${page.path}`).map((page) => [`/${page.path}`, page.to] as const),
]);

export const movedTo = (to: string) => movedPages.get(to);
