import "@mantine/code-highlight/styles.css";
import "@mantine/spotlight/styles.css";
import "@mantinex/demo/styles.css";

import { CodeHighlightAdapterProvider, createShikiAdapter } from "@mantine/code-highlight";
import {
	Box,
	Burger,
	Button,
	Container,
	Drawer,
	Group,
	type MantineColorScheme,
	NavLink,
	ScrollArea,
	SegmentedControl,
	Stack,
	Text,
	useMantineColorScheme,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Spotlight, spotlight } from "@mantine/spotlight";
import { IconSearch } from "@tabler/icons-react";
import { Link, Outlet, useNavigate, useParams } from "react-router";
import { examples } from "./navigation";
import { findPage, groups } from "./pages";
import classes from "./Shell.module.css";

const shikiAdapter = createShikiAdapter(async () => {
	const [{ createHighlighterCore }, { createJavaScriptRegexEngine }, { bundledLanguages }] = await Promise.all([
		import("shiki/core"),
		import("shiki/engine/javascript"),
		import("shiki/langs"),
	]);

	return createHighlighterCore({
		langs: [bundledLanguages.tsx, bundledLanguages.bash, bundledLanguages.css, bundledLanguages.json],
		themes: [],
		engine: createJavaScriptRegexEngine(),
	});
});

const containerSize = "90rem";

const sections = [
	...groups.map(({ label, pages }) => ({
		label,
		links: pages.map(({ name, description }) => ({ name, description, to: `/${name}` })),
	})),
	{ label: "Examples", links: examples },
];

function Navigation({ activeName, onNavigate }: { activeName: string | undefined; onNavigate: () => void }) {
	return (
		<Stack component="nav" aria-label="Documentation" gap="xl">
			{sections.map((section) => (
				<div key={section.label}>
					<Text size="sm" fw={600} c="bright" pl="sm" mb={5}>
						{section.label}
					</Text>
					{section.links.map(({ name, to }) => (
						<NavLink
							key={to}
							component={Link}
							to={to}
							label={name}
							active={name === activeName}
							aria-current={name === activeName ? "page" : undefined}
							onClick={onNavigate}
							p={4}
							pl="xs"
							styles={{ root: { borderRadius: "var(--mantine-radius-md)", cursor: "pointer" } }}
						/>
					))}
				</div>
			))}
		</Stack>
	);
}

export default function Shell() {
	const page = findPage(useParams().name);

	const navigate = useNavigate();

	const { colorScheme, setColorScheme } = useMantineColorScheme();

	const [navigationOpened, { toggle: toggleNavigation, close: closeNavigation }] = useDisclosure();

	return (
		<CodeHighlightAdapterProvider adapter={shikiAdapter}>
			<div className={classes.root}>
				<header className={classes.header}>
					<Container size={containerSize} h="100%">
						<Group h="100%" justify="space-between" wrap="nowrap">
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
							<Group>
								<Button onClick={spotlight.open}>Open spotlight</Button>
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
						</Group>
					</Container>
				</header>

				<Container size={containerSize}>
					<div className={classes.inner}>
						<Box className={classes.navbar} visibleFrom="sm">
							<ScrollArea h="100%">
								<Box pt="xl" pb={80} pr="md">
									<Navigation activeName={page?.name} onNavigate={closeNavigation} />
								</Box>
							</ScrollArea>
						</Box>

						<main className={classes.content}>
							<Outlet />
						</main>
					</div>
				</Container>

				<Drawer opened={navigationOpened} onClose={closeNavigation} hiddenFrom="sm" size="xs" title="Mantine blocks">
					<Navigation activeName={page?.name} onNavigate={closeNavigation} />
				</Drawer>

				<Spotlight
					actions={sections.map(({ label, links }) => ({
						group: label,
						actions: links.map(({ name, description, to }) => ({
							id: to,
							label: name,
							description,
							onClick: () => navigate(to),
						})),
					}))}
					nothingFound="Nothing found..."
					highlightQuery
					searchProps={{
						leftSection: <IconSearch size={20} />,
						placeholder: "Search...",
					}}
				/>
			</div>
		</CodeHighlightAdapterProvider>
	);
}
