import { siteDescription, tabs } from "../pages";

const base = import.meta.env.BASE_URL;

export function loader() {
	const sections = tabs.flatMap((tab) =>
		tab.sections.map(({ label, links }) =>
			[
				`## ${label ? `${tab.label}: ${label}` : tab.label}`,
				links
					.map(
						({ name, description, to }) => `- [${name}](${base}${to.slice(1)})${description ? `: ${description}` : ""}`,
					)
					.join("\n"),
			].join("\n\n"),
		),
	);
	const text = [
		"# Mantine blocks",
		`> ${siteDescription}`,
		`Every page below, with its props tables and the code of its demos, is in [llms-full.txt](${base}llms-full.txt).`,
		...sections,
	].join("\n\n");

	return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
