import {
	ActionIcon,
	AppShell,
	type AppShellProps,
	type AppShellStylesNames,
	Box,
	Burger,
	Button,
	type Factory,
	factory,
	Group,
	ScrollArea,
	Stack,
	type StylesApiProps,
	Text,
	Tooltip,
	useProps,
	useResolvedStylesApi,
	useStyles,
} from "@mantine/core";
import { useElementSize } from "@mantine/hooks";
import { IconSearch } from "@tabler/icons-react";
import { cloneElement, type ReactElement, type ReactNode, useEffect, useRef } from "react";
import { type AppFrameOptions, useAppFrame } from "../../hooks/useAppFrame";
import { type Shortcut, ShortcutHint } from "../ShortcutHint/ShortcutHint";
import { currentItem, SidebarNav, type SidebarNavProps, type SidebarNavSection } from "../SidebarNav/SidebarNav";
import type { UserMenuProps } from "../UserMenu/UserMenu";
import classes from "./AppFrame.module.css";

export type AppFrameStylesNames = AppShellStylesNames | "title" | "banner" | "content";

export interface AppFrameProps
	extends AppFrameOptions,
		Omit<
			AppShellProps,
			| "navbar"
			| "header"
			| "layout"
			| "resize"
			| "title"
			| "children"
			| "classNames"
			| "styles"
			| "vars"
			| "unstyled"
			| "attributes"
		>,
		StylesApiProps<AppFrameFactory> {
	/** The app's name, at the top of the sidebar, and in the header on phones */
	title: ReactNode;
	/** The sidebar's navigation, as `SidebarNav`'s `sections`: each `{ label, items }`, where an item is `{ label, href, matchPath, icon, badge, items, defaultOpened, keywords, shortcut }` */
	sections: SidebarNavSection[];
	/** At the bottom of the sidebar, such as settings or help */
	bottomSections?: SidebarNavSection[];
	/** The page the sidebar highlights, such as the router's location */
	currentPath?: string;
	/** Runs on a click on a sidebar link, after closing the sidebar on phones */
	onNavigate?: SidebarNavProps["onNavigate"];
	/** A `TenantSwitcher` under the title, which the frame shows as its avatar while the sidebar is collapsed */
	switcher?: ReactElement<{ collapsed?: boolean }>;
	/** A `CommandPalette` without a trigger: the frame gives it a search button, and the sidebar's sections as places unless it has `navigation` of its own */
	search?: ReactElement<{ children?: ReactNode; navigation?: SidebarNavSection[]; shortcut?: Shortcut | null }>;
	/** A `UserMenu` at the bottom of the sidebar, which the frame shows with the user's name unless the sidebar is collapsed */
	userMenu?: ReactElement<Pick<UserMenuProps, "position" | "withName">>;
	/** Above the page and outside its scrolling, such as a `SystemBanner` */
	banner?: ReactNode;
	/** The page */
	children?: ReactNode;
	/** @default "Search" */
	searchLabel?: string;
	/** Accessible name of the navigation at the bottom @default "Secondary navigation" */
	bottomNavigationLabel?: string;
	/** Accessible name of the sidebar, which holds the navigations @default "Sidebar" */
	sidebarLabel?: string;
	/** Height of the header on phones @default 48 */
	headerHeight?: number;
	__staticSelector?: string;
}

export type AppFrameFactory = Factory<{
	props: AppFrameProps;
	ref: HTMLDivElement;
	stylesNames: AppFrameStylesNames;
}>;

const defaultProps = {
	variant: "inset",
	padding: "lg",
	searchLabel: "Search",
	bottomNavigationLabel: "Secondary navigation",
	sidebarLabel: "Sidebar",
	headerHeight: 48,
} satisfies Partial<AppFrameProps>;

const noSections: SidebarNavSection[] = [];

export const AppFrame = factory<AppFrameFactory>((_props) => {
	"use memo";

	const props = useProps("AppFrame", defaultProps, _props);
	const {
		title,
		sections,
		bottomSections = noSections,
		currentPath,
		onNavigate,
		switcher,
		search,
		banner,
		userMenu,
		children,
		searchLabel,
		bottomNavigationLabel,
		sidebarLabel,
		headerHeight,
		sidebarWidth,
		railWidth,
		breakpoint,
		storageKey,
		sidebarMinWidth,
		sidebarMaxWidth,
		resizeLabel,
		openNavigationLabel,
		closeNavigationLabel,
		collapseLabel,
		expandLabel,
		shortcutDescription,
		__staticSelector,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<AppFrameFactory>({
		name: ["AppFrame", __staticSelector],
		classes,
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});
	const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<AppFrameFactory>({
		classNames,
		styles,
		props: props,
	});

	const content = useRef<HTMLDivElement>(null);

	const frame = useAppFrame({
		sidebarWidth,
		railWidth,
		breakpoint,
		storageKey,
		sidebarMinWidth,
		sidebarMaxWidth,
		resizeLabel,
		openNavigationLabel,
		closeNavigationLabel,
		collapseLabel,
		expandLabel,
		shortcutDescription,
	});
	const { ref: bannerRef, height: bannerHeight } = useElementSize();

	const rail = frame.nav.collapsed;
	const bannerOffset = banner ? bannerHeight : 0;

	// biome-ignore lint/correctness/useExhaustiveDependencies: a new page starts at its top
	useEffect(() => {
		content.current?.scrollTo({ top: 0 });
	}, [currentPath]);

	const current = currentItem([...sections, ...bottomSections], currentPath);
	const atBottom = current !== undefined && currentItem(bottomSections, current.href) === current;

	const navigate: SidebarNavProps["onNavigate"] = (item, event) => {
		frame.nav.onNavigate();
		onNavigate?.(item, event);
	};

	const shortcut = search?.props.shortcut === undefined ? "mod+K" : search.props.shortcut;

	const trigger = rail ? (
		<Tooltip label={searchLabel} position="right">
			<ActionIcon variant="default" size="lg" mx="auto" display="flex" aria-label={searchLabel}>
				<IconSearch size="1.1em" aria-hidden />
			</ActionIcon>
		</Tooltip>
	) : (
		<Button
			variant="default"
			fullWidth
			justify="space-between"
			fw={400}
			rightSection={shortcut && <ShortcutHint keys={shortcut} />}
		>
			<Group gap="xs" wrap="nowrap">
				<IconSearch size="1em" aria-hidden />
				{searchLabel}
			</Group>
		</Button>
	);

	return (
		<AppShell
			layout="alt"
			header={{ height: headerHeight, collapsed: !frame.phone }}
			navbar={frame.navbar}
			resize={frame.resize}
			classNames={resolvedClassNames}
			styles={resolvedStyles}
			unstyled={unstyled}
			attributes={attributes}
			{...getStyles("root")}
			{...others}
		>
			{frame.phone && (
				<AppShell.Header {...getStyles("header")}>
					<Group h="100%" px="md" gap="sm" wrap="nowrap">
						<Burger {...frame.burger} />
						<Text component="div" fw={700} truncate {...getStyles("title")}>
							{title}
						</Text>
					</Group>
				</AppShell.Header>
			)}

			<AppShell.Navbar p="sm" aria-label={sidebarLabel} {...getStyles("navbar")}>
				<AppShell.Section {...getStyles("section")}>
					<Group mb="sm" pl={rail ? 0 : "xs"} justify={rail ? "center" : "space-between"} wrap="nowrap">
						{!rail && (
							<Text component="div" fw={700} truncate {...getStyles("title")}>
								{title}
							</Text>
						)}
						<Burger {...frame.burger} />
					</Group>
					{switcher && <Box mb="sm">{cloneElement(switcher, { collapsed: rail })}</Box>}
					{search &&
						cloneElement(search, {
							navigation: search.props.navigation ?? [...sections, ...bottomSections],
							children: trigger,
						})}
				</AppShell.Section>

				<AppShell.Section grow component={ScrollArea} my="md" {...getStyles("section")}>
					<SidebarNav
						sections={sections}
						currentPath={atBottom ? undefined : currentPath}
						collapsed={rail}
						onNavigate={navigate}
					/>
				</AppShell.Section>

				{(bottomSections.length > 0 || userMenu) && (
					<AppShell.Section {...getStyles("section")}>
						{bottomSections.length > 0 && (
							<SidebarNav
								sections={bottomSections}
								currentPath={atBottom ? currentPath : undefined}
								collapsed={rail}
								onNavigate={navigate}
								label={bottomNavigationLabel}
								mb="xs"
							/>
						)}
						{rail ? (
							<Stack gap="xs" align="center">
								{userMenu &&
									cloneElement(userMenu, {
										position: userMenu.props.position ?? "right-end",
										withName: userMenu.props.withName ?? false,
									})}
							</Stack>
						) : (
							userMenu && (
								<Group gap="sm" wrap="nowrap">
									{cloneElement(userMenu, {
										position: userMenu.props.position ?? "top-start",
										withName: userMenu.props.withName ?? true,
									})}
								</Group>
							)
						)}
					</AppShell.Section>
				)}
			</AppShell.Navbar>

			<AppShell.Main {...getStyles("main", { style: { "--app-frame-banner-offset": `${bannerOffset}px` } })}>
				{banner && (
					<div ref={bannerRef} {...getStyles("banner")}>
						{banner}
					</div>
				)}
				<div ref={content} {...getStyles("content")}>
					{children}
				</div>
			</AppShell.Main>
		</AppShell>
	);
});

AppFrame.classes = classes;
AppFrame.displayName = "mantine-blocks/AppFrame";
