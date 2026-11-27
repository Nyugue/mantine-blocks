import "@mantine/core/styles.css";
import "@mantine/code-highlight/styles.css";
import "@mantinex/demo/styles.css";

import { CodeHighlight, CodeHighlightAdapterProvider, createShikiAdapter } from "@mantine/code-highlight";
import {
	Alert,
	AppShell,
	Burger,
	Group,
	type MantineColorScheme,
	MantineProvider,
	NavLink,
	SegmentedControl,
	Stack,
	Tabs,
	Text,
	Typography,
	useMantineColorScheme,
} from "@mantine/core";
import { useDisclosure, useHash } from "@mantine/hooks";
import { Demo, type MantineDemo } from "@mantinex/demo";
import { Marked, type Token } from "marked";
import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { type DocsPage, demoName, pages } from "./pages";

const shikiAdapter = createShikiAdapter(async () => {
	const { createHighlighter } = await import("shiki");

	return createHighlighter({ langs: ["tsx", "bash", "css", "json"], themes: [] });
});

const markdownParser = new Marked({ gfm: true });

function Markdown({ source, demos }: { source: string; demos: Record<string, MantineDemo> }) {
	const blocks: ReactNode[] = [];

	let prose: Token[] = [];

	const addProse = () => {
		if (prose.length === 0) return;

		const html = markdownParser.parser(prose);

		// biome-ignore lint/security/noDangerouslySetInnerHtml: renders this repository's own docs pages, never user input
		blocks.push(<Typography key={blocks.length} dangerouslySetInnerHTML={{ __html: html }} />);

		prose = [];
	};

	for (const token of markdownParser.lexer(source)) {
		const demo = token.type === "html" ? demoName(token.raw) : undefined;

		if (demo !== undefined) {
			addProse();

			const data = demos[demo];

			blocks.push(
				data ? (
					<Demo key={blocks.length} data={data} />
				) : (
					<Alert key={blocks.length} color="red" title={`No demo named "${demo}"`}>
						Export it from this component's demos/index.ts.
					</Alert>
				),
			);
		} else if (token.type === "code") {
			addProse();

			blocks.push(
				<CodeHighlight key={blocks.length} code={token.text} language={token.lang || "tsx"} withBorder radius="md" />,
			);
		} else {
			prose.push(token);
		}
	}

	addProse();

	return (
		<Stack gap="xl">
			{source.split(/^(?=## )/m).map((section) => (
				<Stack key={section} gap="lg">
					{blocks}
				</Stack>
			))}
		</Stack>
	);
}

function useCurrentPage() {
	const [hash] = useHash();

	const name = decodeURIComponent(hash.replace(/^#/, ""));

	return pages.find((page) => page.name === name) ?? pages[0];
}

function Page({ page }: { page: DocsPage }) {
	return (
		<Stack gap="xl">
			<Markdown source={page.intro} demos={page.demos} />

			<Tabs defaultValue={page.tabs[0]?.label} keepMounted={false}>
				<Tabs.List>
					{page.tabs.map((tab) => (
						<Tabs.Tab key={tab.label} value={tab.label}>
							{tab.label}
						</Tabs.Tab>
					))}
				</Tabs.List>
				{page.tabs.map((tab) => (
					<Tabs.Panel key={tab.label} value={tab.label} pt="xl">
						<Markdown source={tab.markdown} demos={page.demos} />
					</Tabs.Panel>
				))}
			</Tabs>
		</Stack>
	);
}

function Docs() {
	const page = useCurrentPage();

	const { colorScheme, setColorScheme } = useMantineColorScheme();

	const [navigationOpened, { toggle: toggleNavigation, close: closeNavigation }] = useDisclosure();

	return (
		<AppShell
			header={{ height: 56 }}
			navbar={{ width: 240, breakpoint: "sm", collapsed: { mobile: !navigationOpened } }}
			padding="xl"
		>
			<AppShell.Header>
				<Group h="100%" px="md" justify="space-between" wrap="nowrap">
					<Group gap="sm" wrap="nowrap">
						<Burger
							opened={navigationOpened}
							onClick={toggleNavigation}
							hiddenFrom="sm"
							size="sm"
							aria-label="Toggle navigation"
						/>
						<Text fw={700}>Mantine blocks</Text>
					</Group>
					<SegmentedControl
						size="xs"
						value={colorScheme}
						onChange={(value) => setColorScheme(value as MantineColorScheme)}
						data={[
							{ value: "light", label: "Light" },
							{ value: "dark", label: "Dark" },
							{ value: "auto", label: "System" },
						]}
					/>
				</Group>
			</AppShell.Header>

			<AppShell.Navbar p="sm" aria-label="Components">
				{pages.map(({ name }) => (
					<NavLink
						key={name}
						href={`#${name}`}
						label={name}
						active={name === page?.name}
						aria-current={name === page?.name ? "page" : undefined}
						onClick={closeNavigation}
					/>
				))}
			</AppShell.Navbar>

			<AppShell.Main>
				{page && (
					<Stack maw={860} mx="auto">
						{/* A new key per page resets the tabs to Documentation */}
						<Page key={page.name} page={page} />
					</Stack>
				)}
			</AppShell.Main>
		</AppShell>
	);
}

const root = document.getElementById("root");

if (root) {
	createRoot(root).render(
		<MantineProvider defaultColorScheme="auto">
			<CodeHighlightAdapterProvider adapter={shikiAdapter}>
				<Docs />
			</CodeHighlightAdapterProvider>
		</MantineProvider>,
	);
}
