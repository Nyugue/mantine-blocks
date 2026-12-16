import "@mantine/code-highlight/styles.css";
import "@mantinex/demo/styles.css";

import { CodeHighlightAdapterProvider, createShikiAdapter } from "@mantine/code-highlight";
import {
	ActionIcon,
	Anchor,
	Box,
	Burger,
	Container,
	Drawer,
	Group,
	Input,
	ScrollArea,
	Tabs,
	useComputedColorScheme,
	useMantineColorScheme,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Spotlight, spotlight } from "@mantine/spotlight";
import { IconMoon, IconSearch, IconSun } from "@tabler/icons-react";
import { BlocksProvider, createFavoritesStore, ShortcutHint, SidebarNav, type Statuses } from "mantine-blocks";
import { NuqsAdapter } from "nuqs/adapters/react-router/v8";
import type { ComponentProps } from "react";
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
			bundledLanguages.javascript,
			bundledLanguages.python,
		],
		themes: [],
		engine: createJavaScriptRegexEngine(),
	});
});

const statuses = {
	invoice: { draft: "neutral", sent: "info", paid: "success", due: "warning", overdue: "danger" },
	member: { active: "success", invited: "info", suspended: "neutral" },
	subscription: { trialing: "info", active: "success", past_due: "warning", unpaid: "danger", canceled: "neutral" },
	order: { pending: "warning", paid: "success", canceled: "neutral" },
	step: { completed: "success", running: "info", failed: "danger" },
	run: { queued: "neutral", running: "info", succeeded: "success", failed: "danger", canceled: "neutral" },
	delivery: { succeeded: "success", failed: "danger", pending: "info" },
	customer: { trialing: "info", active: "success", past_due: "warning", canceled: "neutral" },
	issue: {
		backlog: "neutral",
		todo: "neutral",
		in_progress: "info",
		in_review: "warning",
		done: "success",
		canceled: "neutral",
	},
} satisfies Statuses;

const defaultFormats = { locale: "en-US" };

function RouterLink({ href = "", ...others }: ComponentProps<"a">) {
	return <Link to={href} {...others} />;
}

const containerSize = "90rem";

function SectionTabs() {
	const { pathname } = useLocation();

	return (
		<Tabs value={tabOf(pathname).label} classNames={{ list: classes.tabsList, tab: classes.tab }}>
			<Tabs.List>
				{tabs.map((tab) => (
					<Tabs.Tab key={tab.label} value={tab.label} renderRoot={(props) => <Link to={tab.to} {...props} />}>
						{tab.label}
					</Tabs.Tab>
				))}
			</Tabs.List>
		</Tabs>
	);
}

function Navigation({ onNavigate }: { onNavigate: () => void }) {
	const { pathname } = useLocation();
	const sections = tabOf(pathname).sections.map(({ label, links }) => ({
		label,
		items: links.map(({ name, to }) => ({ label: name, href: to })),
	}));

	return (
		<SidebarNav
			label="Documentation"
			sections={sections}
			currentPath={pathname}
			onNavigate={onNavigate}
			classNames={{ link: classes.navLink }}
		/>
	);
}

function Frame() {
	const [navigationOpened, { toggle: toggleNavigation, close: closeNavigation }] = useDisclosure();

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

	return (
		<CodeHighlightAdapterProvider adapter={shikiAdapter}>
			<div className={classes.root}>
				<header className={classes.header}>
					<Container size={containerSize}>
						<Group className={classes.headerMain} justify="space-between" wrap="nowrap">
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
									<Box component={IconSun} size={18} lightHidden />
									<Box component={IconMoon} size={18} darkHidden />
								</ActionIcon>
							</Group>
						</Group>
						<Box visibleFrom="sm">
							<SectionTabs />
						</Box>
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
							group: label ?? tab.label,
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

const demoStores = { favorites: createFavoritesStore() };

export default function Shell() {
	return (
		<BlocksProvider
			defaultColorScheme="auto"
			defaultTheme={{ primaryColor: "violet" }}
			statuses={statuses}
			defaultFormats={defaultFormats}
			linkComponent={RouterLink}
			stores={demoStores}
		>
			<NuqsAdapter>
				<Frame />
			</NuqsAdapter>
		</BlocksProvider>
	);
}
