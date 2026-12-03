import "@mantine/code-highlight/styles.css";
import "@mantinex/demo/styles.css";

import { CodeHighlightAdapterProvider, createShikiAdapter } from "@mantine/code-highlight";
import {
	ActionIcon,
	Anchor,
	Box,
	Burger,
	Button,
	Container,
	Drawer,
	Group,
	Input,
	ScrollArea,
	useComputedColorScheme,
	useMantineColorScheme,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Spotlight, spotlight } from "@mantine/spotlight";
import { IconMoon, IconSearch, IconSun } from "@tabler/icons-react";
import { ShortcutHint, SidebarNav } from "mantine-blocks";
import { flushSync } from "react-dom";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import { tabOf, tabs } from "./pages";
import classes from "./Shell.module.css";
import { ThemeEditor } from "./ThemeEditor";

const shikiAdapter = createShikiAdapter(async () => {
	const [{ createHighlighterCore }, { createJavaScriptRegexEngine }, { bundledLanguages }] = await Promise.all([
		import("shiki/core"),
		import("shiki/engine/javascript"),
		import("shiki/langs"),
	]);

	return createHighlighterCore({
		langs: [
			bundledLanguages.tsx,
			bundledLanguages.bash,
			bundledLanguages.css,
			bundledLanguages.json,
			bundledLanguages.diff,
		],
		themes: [],
		engine: createJavaScriptRegexEngine(),
	});
});

const containerSize = "90rem";

const gettingStarted = { items: [{ label: "Getting started", href: "/" }] };

function SectionTabs() {
	const { pathname } = useLocation();
	const active = tabOf(pathname);

	return (
		<Group component="nav" aria-label="Sections" gap={4} wrap="nowrap">
			{tabs.map((tab) => (
				<Button
					key={tab.label}
					component={Link}
					to={tab.to}
					variant={tab === active ? "light" : "subtle"}
					size="compact-sm"
					aria-current={tab === active ? "true" : undefined}
				>
					{tab.label}
				</Button>
			))}
		</Group>
	);
}

function Navigation({ onNavigate }: { onNavigate: () => void }) {
	const { pathname } = useLocation();
	const tab = tabOf(pathname);
	const sections = tab.sections.map(({ label, links }) => ({
		label,
		items: links.map(({ name, to }) => ({ label: name, href: to })),
	}));

	return (
		<SidebarNav
			label="Documentation"
			sections={tab === tabs[0] ? [gettingStarted, ...sections] : sections}
			currentPath={pathname}
			onNavigate={onNavigate}
			classNames={{ link: classes.navLink }}
		/>
	);
}

export default function Shell() {
	const navigate = useNavigate();

	const { setColorScheme } = useMantineColorScheme();

	const colorScheme = useComputedColorScheme("light", { getInitialValueInEffect: true });

	const toggleColorScheme = () => {
		const next = colorScheme === "dark" ? "light" : "dark";

		if (!("startViewTransition" in document) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
			setColorScheme(next);
		} else {
			document.startViewTransition(() => flushSync(() => setColorScheme(next)));
		}
	};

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
								<Anchor component={Link} to="/" fw={700} c="bright" underline="never">
									Mantine blocks
								</Anchor>
								<Box visibleFrom="sm" ml="md">
									<SectionTabs />
								</Box>
							</Group>
							<Group gap="xs" wrap="nowrap">
								<Input
									component="button"
									type="button"
									pointer
									visibleFrom="sm"
									w={220}
									leftSection={<IconSearch size={16} />}
									rightSection={<ShortcutHint keys="mod+K" />}
									rightSectionWidth={64}
									onClick={spotlight.open}
								>
									<Input.Placeholder>Search</Input.Placeholder>
								</Input>
								<ActionIcon hiddenFrom="sm" aria-label="Search" onClick={spotlight.open}>
									<IconSearch size={18} />
								</ActionIcon>
								<ThemeEditor />
								<ActionIcon aria-label="Toggle colour scheme" onClick={toggleColorScheme}>
									{colorScheme === "dark" ? <IconSun size={18} /> : <IconMoon size={18} />}
								</ActionIcon>
							</Group>
						</Group>
					</Container>
				</header>

				<Container size={containerSize}>
					<div className={classes.inner}>
						<Box className={classes.navbar} visibleFrom="sm">
							<ScrollArea h="100%">
								<Box pt="xl" pb={80} pr="md">
									<Navigation onNavigate={closeNavigation} />
								</Box>
							</ScrollArea>
						</Box>

						<main className={classes.content}>
							<Outlet />
						</main>
					</div>
				</Container>

				<Drawer opened={navigationOpened} onClose={closeNavigation} hiddenFrom="sm" size="xs" title="Mantine blocks">
					<Box mb="md">
						<SectionTabs />
					</Box>
					<Navigation onNavigate={closeNavigation} />
				</Drawer>

				<Spotlight
					actions={tabs.flatMap((tab) =>
						tab.sections.map(({ label, links }) => ({
							group: tab === tabs[0] ? label : `${tab.label} ${label.toLowerCase()}`,
							actions: links.map(({ name, description, to }) => ({
								id: to,
								label: name,
								description,
								onClick: () => navigate(to),
							})),
						})),
					)}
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
