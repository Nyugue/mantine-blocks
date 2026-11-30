import "@mantine/code-highlight/styles.css";
import "@mantine/spotlight/styles.css";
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
	NavLink,
	ScrollArea,
	Stack,
	Text,
	useComputedColorScheme,
	useMantineColorScheme,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Spotlight, spotlight } from "@mantine/spotlight";
import { IconMoon, IconSearch, IconSun } from "@tabler/icons-react";
import { ShortcutHint } from "mantine-blocks";
import { flushSync } from "react-dom";
import { Link, Outlet, useMatch, useNavigate, useParams } from "react-router";
import { findPage, sections } from "./pages";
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

const linkProps = {
	p: 4,
	pl: "xs",
	styles: { root: { borderRadius: "var(--mantine-radius-md)", cursor: "pointer" } },
} as const;

function Navigation({ activeName, onNavigate }: { activeName: string | undefined; onNavigate: () => void }) {
	const home = useMatch("/") !== null;

	return (
		<Stack component="nav" aria-label="Documentation" gap="xl">
			<NavLink
				component={Link}
				to="/"
				label="Getting started"
				active={home}
				aria-current={home ? "page" : undefined}
				onClick={onNavigate}
				{...linkProps}
			/>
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
							{...linkProps}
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
