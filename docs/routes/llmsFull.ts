import adminKitGuide from "../admin-kit.md?raw";
import adoptingGuide from "../adopting.md?raw";
import blocksGuide from "../blocks.md?raw";
import fieldsGuide from "../fields.md?raw";
import gettingStartedGuide from "../getting-started.md?raw";
import { findPage, plainMarkdown, siteDescription, tabs } from "../pages";
import saasKitGuide from "../saas-kit.md?raw";
import translatingGuide from "../translating.md?raw";

const guides: Record<string, string> = {
	"/": gettingStartedGuide,
	"/blocks": blocksGuide,
	"/admin-kit": adminKitGuide,
	"/saas-kit": saasKitGuide,
	"/fields": fieldsGuide,
	"/adopting": adoptingGuide,
	"/translating": translatingGuide,
};

export function loader() {
	const links = new Map(
		tabs.flatMap((tab) => tab.sections.flatMap((section) => section.links)).map((link) => [link.to, link]),
	);
	const pages = [...links.values()].flatMap(({ name, to }) => {
		const page = findPage(to);
		const guide = guides[to];

		if (page) {
			return [plainMarkdown(page)];
		}

		if (guide) {
			return [`# ${name}\n\n${plainMarkdown({ markdown: guide, demos: {} })}`];
		}

		return [];
	});

	return new Response(`# Mantine blocks\n\n> ${siteDescription}\n\n---\n\n${pages.join("\n\n---\n\n")}\n`, {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
}
