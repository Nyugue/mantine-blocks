import type { MantineDemo } from "@mantinex/demo";

const markdownFiles = import.meta.glob<string>("../src/components/*/*.md", {
	query: "?raw",
	import: "default",
	eager: true,
});

const demoModules = import.meta.glob<Record<string, MantineDemo>>("../src/components/*/demos/index.ts", {
	eager: true,
});

interface DocsTab {
	label: string;
	markdown: string;
}

export interface DocsPage {
	name: string;
	intro: string;
	tabs: DocsTab[];
	demos: Record<string, MantineDemo>;
}

const ownTabs = ["Props", "Styles API"];

export function demoName(html: string) {
	return html.trim().match(/^<!--\s*demo:([\w-]+)\s*-->$/)?.[1];
}

function toPage(path: string, markdown: string): DocsPage {
	const [intro = "", ...sections] = markdown.split(/^(?=## )/m);

	const headingOf = (section: string) => section.slice(3, section.indexOf("\n")).trim();
	const bodyOf = (section: string) => section.slice(section.indexOf("\n") + 1);

	const tabs: DocsTab[] = [
		{ label: "Documentation", markdown: sections.filter((section) => !ownTabs.includes(headingOf(section))).join("") },
		...ownTabs.map((label) => ({
			label,
			markdown: sections
				.filter((section) => headingOf(section) === label)
				.map(bodyOf)
				.join(""),
		})),
	];

	return {
		name: path.split("/").at(-2) ?? path,
		intro,
		tabs: tabs.filter((tab) => tab.markdown.trim() !== ""),
		demos: demoModules[path.replace(/[^/]+\.md$/, "demos/index.ts")] ?? {},
	};
}

export const pages: DocsPage[] = Object.entries(markdownFiles)
	.map(([path, markdown]) => toPage(path, markdown))
	.sort((first, second) => first.name.localeCompare(second.name));
