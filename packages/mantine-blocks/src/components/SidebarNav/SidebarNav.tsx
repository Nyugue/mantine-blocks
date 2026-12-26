import {
	ActionIcon,
	Box,
	type BoxProps,
	Center,
	Collapse,
	type ElementProps,
	type Factory,
	factory,
	type GetStylesApi,
	Indicator,
	Menu,
	NavLink,
	type StylesApiProps,
	Text,
	Tooltip,
	UnstyledButton,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconCaretDownFilled, IconDots } from "@tabler/icons-react";
import {
	type CSSProperties,
	type KeyboardEvent,
	type MouseEvent,
	type ReactElement,
	type ReactNode,
	useEffect,
	useId,
	useState,
} from "react";
import { Count } from "../../shared/Count";
import { usePreference } from "../../shared/stores";
import { useBlocksSettings } from "../../theme/BlocksProvider";
import type { Shortcut } from "../ShortcutHint/ShortcutHint";
import classes from "./SidebarNav.module.css";

export interface SidebarNavAction {
	label: string;
	icon?: ReactNode;
	run: () => void;
}

export interface SidebarNavItem {
	label: string;
	/** Rendered through the provider's `linkComponent`. A group with `items` has none. */
	href?: string;
	/** Keeps the item current on every page under this path, such as a section that links to its first page @default its `href` */
	matchPath?: string;
	icon?: ReactNode;
	/** A count shown after the label, such as unread messages */
	badge?: number;
	/** Makes the item a group that opens to show these */
	items?: SidebarNavItem[];
	/** Opens the group at first, as it does while the group holds the current page */
	defaultOpened?: boolean;
	/** Other words `CommandPalette` finds it by */
	keywords?: string[];
	/** The keys the app binds to this page, pressed in turn, such as `["g", "c"]`, which `CommandPalette` shows */
	shortcut?: Shortcut[];
	/** A link's menu, from its "…" button, a right-click or Shift+F10, such as "Remove from favorites" */
	actions?: SidebarNavAction[];
	/** Leaves the item out, and its `items` with it, such as a page the user may not open */
	hidden?: boolean;
}

export interface SidebarNavSection {
	/** Shown above the items, and names them for screen readers */
	label?: string;
	items: SidebarNavItem[];
	/** Lets the user fold the section by its label, which the preferences remember. A folded section still shows the current page. */
	collapsible?: boolean;
}

export type SidebarNavStylesNames = "root" | "section" | "sectionLabel" | "link";

export interface SidebarNavProps extends BoxProps, StylesApiProps<SidebarNavFactory>, ElementProps<"nav"> {
	/** Each `{ label, items, collapsible }`, where an item is `{ label, href, matchPath, icon, badge, items, defaultOpened, keywords, shortcut, actions, hidden }`. `matchPath` keeps an item current on every page under it, `badge` shows a count, `items` makes it a group, which `defaultOpened` starts open, and a link's `actions`, each `{ label, icon, run }`, open from its \"…\" button, a right-click or Shift+F10. `hidden` leaves an item out, such as a page the user may not open. `CommandPalette` finds an item by its `keywords` and shows its `shortcut`, which your app binds. */
	sections: SidebarNavSection[];
	/** The current page's path, from your router. The item whose `matchPath` or `href` is its longest prefix is the current page. */
	currentPath?: string;
	/** Runs when a link is clicked, such as to close the navigation on a phone */
	onNavigate?: (item: SidebarNavItem, event: MouseEvent<HTMLElement>) => void;
	/** Shows icons only, each row staying where it is with its label, such as from `useAppFrame`, which opens the sidebar on hover */
	collapsed?: boolean;
	/** Accessible name of the navigation @default "Main navigation" */
	label?: string;
	/** Names a link's menu of `actions` @default (label) => `Actions for ${label}` */
	actionsLabel?: (label: string) => string;
}

export type SidebarNavFactory = Factory<{
	props: SidebarNavProps;
	ref: HTMLElement;
	stylesNames: SidebarNavStylesNames;
}>;

const defaultProps = {
	label: "Main navigation",
	actionsLabel: (label) => `Actions for ${label}`,
} satisfies Partial<SidebarNavProps>;

const shownItems = (items: SidebarNavItem[]): SidebarNavItem[] =>
	items.flatMap((item) => {
		if (item.hidden) {
			return [];
		}

		if (!item.items) {
			return [item];
		}

		const children = shownItems(item.items);

		return children.length > 0 ? [{ ...item, items: children }] : [];
	});

/** The sections without their hidden items, nor the groups and sections those leave empty */
export const shownSections = (sections: SidebarNavSection[]) =>
	sections.map((section) => ({ ...section, items: shownItems(section.items) })).filter(({ items }) => items.length > 0);

const links = (items: SidebarNavItem[]): SidebarNavItem[] =>
	items.flatMap((item) => (item.items ? links(item.items) : [item]));

const pathOf = (item: SidebarNavItem) => item.matchPath ?? item.href ?? "";

export function currentItem(sections: SidebarNavSection[], currentPath: string | undefined) {
	const matches = (path: string) =>
		path !== "" && currentPath !== undefined && (currentPath === path || currentPath.startsWith(`${path}/`));

	return shownSections(sections)
		.flatMap((section) => links(section.items))
		.filter((item) => matches(pathOf(item)))
		.sort((first, second) => pathOf(second).length - pathOf(first).length)[0];
}

const contains = (item: SidebarNavItem, target: SidebarNavItem | undefined): boolean =>
	item === target || (item.items?.some((child) => contains(child, target)) ?? false);

const keyOf = (item: SidebarNavItem) => item.href ?? item.label;

interface NavItemProps {
	item: SidebarNavItem;
	current: SidebarNavItem | undefined;
	collapsed: boolean;
	onNavigate: SidebarNavProps["onNavigate"];
	actionsLabel: (label: string) => string;
	linkStyles: { className?: string; style?: CSSProperties };
}

/** An item's icon, with a dot for its count in the rail */
function ItemIcon({ item, rail }: { item: SidebarNavItem; rail: boolean }) {
	const dotted = rail && links([item]).some((link) => Boolean(link.badge));

	return (
		<Indicator disabled={!dotted}>
			<Center>{item.icon ?? item.label.charAt(0)}</Center>
		</Indicator>
	);
}

/** Whether the text of the element the ref is on is cut, as it changes width. */
function useTruncated<Element extends HTMLElement>(text: string, enabled: boolean) {
	const [element, setElement] = useState<Element | null>(null);
	const [truncated, setTruncated] = useState(false);

	// biome-ignore lint/correctness/useExhaustiveDependencies: a new label is measured again
	useEffect(() => {
		if (!element || !enabled) {
			return;
		}

		const observer = new ResizeObserver(() => setTruncated(element.scrollWidth > element.clientWidth));

		observer.observe(element);

		return () => observer.disconnect();
	}, [element, text, enabled]);

	return { ref: setElement, truncated: enabled && truncated };
}

/** The full label in a tooltip, while the sidebar cuts it */
function LabelTooltip({ label, truncated, children }: { label: string; truncated: boolean; children: ReactElement }) {
	return (
		<Tooltip label={label} disabled={!truncated} position="right" withArrow multiline>
			{children}
		</Tooltip>
	);
}

function NavItem(props: NavItemProps) {
	const { item, current, collapsed, onNavigate, actionsLabel, linkStyles } = props;
	const [actionsOpened, setActionsOpened] = useState(false);

	const { linkComponent: Link } = useBlocksSettings();
	const { ref: labelRef, truncated } = useTruncated<HTMLSpanElement>(item.label, !collapsed);

	const label = (
		<span ref={labelRef} className={classes.label}>
			{item.label}
		</span>
	);

	const icon = (collapsed || item.icon) && <ItemIcon item={item} rail={collapsed} />;

	if (item.items) {
		return (
			<NavLink
				component="button"
				type="button"
				label={
					<LabelTooltip label={item.label} truncated={truncated}>
						{label}
					</LabelTooltip>
				}
				leftSection={icon}
				noWrap
				active={collapsed && contains(item, current)}
				classNames={{ children: classes.children }}
				defaultOpened={item.defaultOpened || contains(item, current)}
				{...linkStyles}
			>
				{item.items.map((child) => (
					<NavItem key={keyOf(child)} {...props} item={child} />
				))}
			</NavLink>
		);
	}

	const active = item === current;
	const count = item.badge !== undefined && <Count value={item.badge} variant="text" />;
	const actions = item.actions ?? [];

	const trailing = actions.length > 0 ? <span className={classes.trailing}>{count}</span> : count;
	const withActionsMenu = actions.length > 0;

	const openActions = (event: KeyboardEvent<HTMLElement>) => {
		if (event.shiftKey && event.key === "F10") {
			event.preventDefault();
			setActionsOpened(true);
		}
	};

	const link = (
		<LabelTooltip label={item.label} truncated={truncated}>
			<NavLink
				label={label}
				leftSection={icon}
				rightSection={trailing}
				noWrap
				active={active}
				aria-current={active ? "page" : undefined}
				aria-keyshortcuts={withActionsMenu ? "Shift+F10" : undefined}
				onClick={(event) => onNavigate?.(item, event)}
				onKeyDown={withActionsMenu ? openActions : undefined}
				renderRoot={(root) => <Link {...root} href={item.href} />}
				{...linkStyles}
			/>
		</LabelTooltip>
	);

	if (!withActionsMenu) {
		return link;
	}

	const menuItems = actions.map((action) => (
		<Menu.Item key={action.label} leftSection={action.icon} onClick={() => action.run()}>
			{action.label}
		</Menu.Item>
	));

	return (
		<Menu position="bottom-start">
			<Menu.ContextMenu>
				<div className={classes.item}>
					{link}
					<Menu position="bottom-end" opened={actionsOpened} onChange={setActionsOpened}>
						<Menu.Target>
							<ActionIcon tabIndex={-1} aria-label={actionsLabel(item.label)} className={classes.more}>
								<IconDots size="1em" aria-hidden />
							</ActionIcon>
						</Menu.Target>
						<Menu.Dropdown>{menuItems}</Menu.Dropdown>
					</Menu>
				</div>
			</Menu.ContextMenu>
			<Menu.Dropdown>{menuItems}</Menu.Dropdown>
		</Menu>
	);
}

interface NavSectionProps {
	section: SidebarNavSection;
	labelId: string;
	current: SidebarNavItem | undefined;
	collapsed: boolean;
	onNavigate: SidebarNavProps["onNavigate"];
	actionsLabel: (label: string) => string;
	getStyles: GetStylesApi<SidebarNavFactory>;
}

function NavSection({ section, labelId, current, collapsed, onNavigate, actionsLabel, getStyles }: NavSectionProps) {
	const foldable = section.collapsible === true && section.label !== undefined;

	const [folded, setFolded] = usePreference(foldable ? `sidebar:${section.label}` : undefined, false);

	const foldedCurrent = folded && current !== undefined && links(section.items).includes(current) ? current : undefined;

	const item = (navItem: SidebarNavItem) => (
		<NavItem
			key={keyOf(navItem)}
			item={navItem}
			current={current}
			collapsed={collapsed}
			onNavigate={onNavigate}
			actionsLabel={actionsLabel}
			linkStyles={getStyles("link")}
		/>
	);

	const label = () => {
		if (!section.label) {
			return null;
		}

		if (foldable) {
			return (
				<UnstyledButton
					id={labelId}
					aria-expanded={!folded}
					onClick={() => setFolded(!folded)}
					mod={{ collapsible: true }}
					{...getStyles("sectionLabel")}
				>
					{section.label}
					<IconCaretDownFilled size="1em" aria-hidden className={classes.chevron} data-folded={folded || undefined} />
				</UnstyledButton>
			);
		}

		return (
			<Text id={labelId} {...getStyles("sectionLabel")}>
				{section.label}
			</Text>
		);
	};

	return (
		<Box
			role={section.label ? "group" : undefined}
			aria-labelledby={section.label ? labelId : undefined}
			{...getStyles("section")}
		>
			{label()}
			{foldable ? (
				<>
					{foldedCurrent && item(foldedCurrent)}
					<Collapse expanded={!folded}>{section.items.map(item)}</Collapse>
				</>
			) : (
				section.items.map(item)
			)}
		</Box>
	);
}

export const SidebarNav = factory<SidebarNavFactory>((_props) => {
	"use memo";

	const props = useProps("SidebarNav", defaultProps, _props);
	const {
		sections,
		currentPath,
		onNavigate,
		collapsed = false,
		label,
		actionsLabel,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		mod,
		...others
	} = props;

	const getStyles = useStyles<SidebarNavFactory>({
		name: "SidebarNav",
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

	const id = useId();

	const shown = shownSections(sections);
	const current = currentItem(shown, currentPath);

	return (
		<Box component="nav" aria-label={label} mod={[{ rail: collapsed }, mod]} {...getStyles("root")} {...others}>
			{shown.map((section, index) => (
				<NavSection
					key={section.label ?? section.items.map(keyOf).join()}
					section={section}
					labelId={`${id}-${index}`}
					current={current}
					collapsed={collapsed}
					onNavigate={onNavigate}
					actionsLabel={actionsLabel}
					getStyles={getStyles}
				/>
			))}
		</Box>
	);
});

SidebarNav.classes = classes;
SidebarNav.displayName = "mantine-blocks/SidebarNav";
