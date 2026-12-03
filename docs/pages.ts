import type { MantineDemo } from "@mantinex/demo";
import { Marked, type Token, type Tokens } from "marked";
import { examples, navigation, refineNavigation } from "./navigation";

const markdownFiles = import.meta.glob<string>(["../src/components/*/*.md", "../src/refine/*/*.md"], {
	query: "?raw",
	import: "default",
	eager: true,
});

const demoModules = import.meta.glob<Record<string, MantineDemo>>(
	["../src/components/*/demos/index.ts", "../src/refine/*/demos/index.ts"],
	{ eager: true },
);

export interface DocsPage {
	name: string;
	path: string;
	description: string;
	markdown: string;
	demos: Record<string, MantineDemo>;
}

export type Block =
	| { type: "html"; html: string }
	| { type: "code"; code: string; language: string }
	| { type: "demo"; name: string; data: MantineDemo | undefined };

const descriptionPattern = /^<!--\s*description:\s*(.*?)\s*-->$/m;

const demoPattern = /^<!--\s*demo:([\w-]+)\s*-->$/;

const ownTabs = ["Props", "Styles API"];

const headingIds = new WeakMap<Token, string>();

const markdown = new Marked({
	gfm: true,
	renderer: {
		heading(token) {
			const id = headingIds.get(token);

			return `<h${token.depth}${id ? ` id="${id}" data-toc` : ""}>${this.parser.parseInline(token.tokens)}</h${token.depth}>\n`;
		},
		link({ href, title, tokens }) {
			const page = !/^([a-z]+:|#|\/)/i.test(href);

			return `<a href="${page ? import.meta.env.BASE_URL + href : href}"${title ? ` title="${title}"` : ""}>${this.parser.parseInline(tokens)}</a>`;
		},
	},
});

const tocHeadings = (tokens: Token[]) =>
	tokens.filter((token): token is Tokens.Heading => token.type === "heading" && token.depth <= 3);

function addHeadingIds(headings: Tokens.Heading[]) {
	const slugs = new Map<string, number>();

	for (const heading of headings) {
		const slug =
			heading.text
				.toLowerCase()
				.replace(/[^a-z0-9]+/g, "-")
				.replace(/^-|-$/g, "") || "section";
		const count = slugs.get(slug) ?? 0;

		slugs.set(slug, count + 1);
		headingIds.set(heading, count === 0 ? slug : `${slug}-${count}`);
	}
}

function toBlocks(tokens: Token[], demos: Record<string, MantineDemo>) {
	const blocks: Block[] = [];

	let prose: Token[] = [];

	const addProse = () => {
		if (prose.length > 0) blocks.push({ type: "html", html: markdown.parser(prose) });

		prose = [];
	};

	for (const token of tokens) {
		const demo = token.type === "html" ? token.raw.trim().match(demoPattern)?.[1] : undefined;

		if (demo !== undefined) {
			addProse();
			blocks.push({ type: "demo", name: demo, data: demos[demo] });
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

const allPages = Object.entries(markdownFiles)
	.map(([file, source]) => {
		const [entry, name = file] = file.split("/").slice(-3, -1);

		return {
			name,
			path: entry === "refine" ? `refine/${name}` : name,
			description: source.match(descriptionPattern)?.[1] ?? "",
			markdown: source,
			demos: demoModules[file.replace(/[^/]+\.md$/, "demos/index.ts")] ?? {},
		};
	})
	.sort((first, second) => first.path.localeCompare(second.path));

const listed = new Set([...navigation, ...refineNavigation].flatMap((group) => group.components));

const groupsOf = (groups: { label: string; components: string[] }[]) =>
	groups.map(({ label, components }) => ({
		label,
		pages: components.flatMap((path) => allPages.filter((page) => page.path === path)),
	}));

const sectionsOf = (groups: { label: string; pages: DocsPage[] }[]) =>
	groups.map(({ label, pages }) => ({
		label,
		links: pages.map(({ name, path, description }) => ({ name, description, to: `/${path}` })),
	}));

export const groups = [
	...groupsOf(navigation),
	{ label: "Other", pages: allPages.filter((page) => !listed.has(page.path)) },
].filter((group) => group.pages.length > 0);

const refineGroups = groupsOf(refineNavigation);

const componentsTab = {
	label: "Components",
	to: "/",
	sections: [...sectionsOf(groups), { label: "Examples", links: examples }],
};

export const tabs = [
	componentsTab,
	{ label: "Refine", to: "/refine/PermissionGate", sections: sectionsOf(refineGroups) },
];

export function tabOf(pathname: string) {
	const path = pathname.replace(/(.)\/$/, "$1");

	return (
		tabs.find((tab) => tab.sections.some((section) => section.links.some((link) => link.to === path))) ?? componentsTab
	);
}

const pages = [...groups, ...refineGroups].flatMap((group) => group.pages);

export function findPage(path: string) {
	return pages.find((page) => page.path === path);
}
