import {
	Badge,
	Box,
	type BoxProps,
	Center,
	Divider,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Indicator,
	Menu,
	NavLink,
	type StylesApiProps,
	Text,
	Tooltip,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconCheck } from "@tabler/icons-react";
import { type CSSProperties, type MouseEvent, type ReactNode, useId } from "react";
import { formatNumber } from "../../core/format";
import { useBlocksSettings, useFormatSettings } from "../../theme/BlocksProvider";
import type { Shortcut } from "../ShortcutHint/ShortcutHint";
import classes from "./SidebarNav.module.css";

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
}

export interface SidebarNavSection {
	/** Shown above the items, and names them for screen readers */
	label?: string;
	items: SidebarNavItem[];
}

export type SidebarNavStylesNames = "root" | "section" | "sectionLabel" | "link";

export interface SidebarNavProps extends BoxProps, StylesApiProps<SidebarNavFactory>, ElementProps<"nav"> {
	/** Each `{ label, items }`, where an item is `{ label, href, matchPath, icon, badge, items, defaultOpened, keywords, shortcut }`. `matchPath` keeps an item current on every page under it, `badge` shows a count, and `items` makes it a group, which `defaultOpened` starts open. `CommandPalette` finds an item by its `keywords` and shows its `shortcut`, which your app binds. */
	sections: SidebarNavSection[];
	/** The current page's path, from your router. The item whose `matchPath` or `href` is its longest prefix is the current page. */
	currentPath?: string;
	/** Runs when a link is clicked, such as to close the navigation on a phone */
	onNavigate?: (item: SidebarNavItem, event: MouseEvent<HTMLElement>) => void;
	/** Shows icons only, with each label in a tooltip and groups as menus, such as from `useAppFrame` */
	collapsed?: boolean;
	/** Accessible name of the navigation @default "Main navigation" */
	label?: string;
}

export type SidebarNavFactory = Factory<{
	props: SidebarNavProps;
	ref: HTMLElement;
	stylesNames: SidebarNavStylesNames;
}>;

const defaultProps = {
	label: "Main navigation",
} satisfies Partial<SidebarNavProps>;

const links = (items: SidebarNavItem[]): SidebarNavItem[] =>
	items.flatMap((item) => (item.items ? links(item.items) : [item]));

const pathOf = (item: SidebarNavItem) => item.matchPath ?? item.href ?? "";

export function currentItem(sections: SidebarNavSection[], currentPath: string | undefined) {
	const matches = (path: string) =>
		path !== "" && currentPath !== undefined && (currentPath === path || currentPath.startsWith(`${path}/`));

	return sections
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
	linkStyles: { className?: string; style?: CSSProperties };
}

const railClassNames = { root: classes.rail, section: classes.railSection, body: classes.hidden };

function Count({ value }: { value: number }) {
	const [{ locale }] = useFormatSettings();

	return (
		<Badge size="sm" variant="light" color="neutral">
			{formatNumber(value, { locale, compact: true })}
		</Badge>
	);
}

function RailIcon({ item, dot }: { item: SidebarNavItem; dot: boolean }) {
	return (
		<Indicator disabled={!dot}>
			<Center>{item.icon ?? item.label.charAt(0)}</Center>
		</Indicator>
	);
}

function RailGroup({ item, current, onNavigate, linkStyles }: NavItemProps) {
	const { linkComponent: Link } = useBlocksSettings();
	const children = links(item.items ?? []);

	return (
		<Menu position="right-start" trigger="click-hover">
			<Menu.Target>
				<NavLink
					component="button"
					type="button"
					label={item.label}
					leftSection={<RailIcon item={item} dot={children.some((child) => Boolean(child.badge))} />}
					active={contains(item, current)}
					classNames={railClassNames}
					{...linkStyles}
				/>
			</Menu.Target>
			<Menu.Dropdown>
				<Menu.Label>{item.label}</Menu.Label>
				{children.map((child) => (
					<Menu.Item
						key={keyOf(child)}
						aria-current={child === current ? "page" : undefined}
						rightSection={child === current && <IconCheck size="1em" aria-hidden />}
						onClick={(event) => onNavigate?.(child, event)}
						renderRoot={(root) => <Link {...root} href={child.href} />}
					>
						{child.label}
					</Menu.Item>
				))}
			</Menu.Dropdown>
		</Menu>
	);
}

function NavItem(props: NavItemProps) {
	const { item, current, collapsed, onNavigate, linkStyles } = props;
	const { linkComponent: Link } = useBlocksSettings();

	if (item.items && collapsed) {
		return <RailGroup {...props} />;
	}

	if (item.items) {
		return (
			<NavLink
				component="button"
				type="button"
				label={item.label}
				leftSection={item.icon}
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
	const count = item.badge !== undefined && <Count value={item.badge} />;

	const link = (
		<NavLink
			label={
				collapsed ? (
					<>
						{item.label} {count}
					</>
				) : (
					item.label
				)
			}
			leftSection={collapsed ? <RailIcon item={item} dot={Boolean(item.badge)} /> : item.icon}
			rightSection={collapsed ? undefined : count}
			classNames={collapsed ? railClassNames : undefined}
			active={active}
			aria-current={active ? "page" : undefined}
			onClick={(event) => onNavigate?.(item, event)}
			renderRoot={(root) => <Link {...root} href={item.href} />}
			{...linkStyles}
		/>
	);

	if (!collapsed) {
		return link;
	}

	return (
		<Tooltip
			label={
				<Group gap="xs" wrap="nowrap">
					{item.label}
					{count}
				</Group>
			}
			position="right"
			withArrow
		>
			{link}
		</Tooltip>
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
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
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

	const current = currentItem(sections, currentPath);

	return (
		<Box component="nav" aria-label={label} {...getStyles("root")} {...others}>
			{sections.map((section, index) => {
				const labelId = `${id}-${index}`;

				return (
					<Box
						key={section.label ?? section.items.map(keyOf).join()}
						role={section.label ? "group" : undefined}
						aria-labelledby={section.label ? labelId : undefined}
						{...getStyles("section")}
					>
						{collapsed && index > 0 && <Divider mb="xs" />}
						{section.label && (
							<Text
								id={labelId}
								size="xs"
								fw={600}
								c="dimmed"
								{...getStyles("sectionLabel", { className: collapsed ? classes.hidden : undefined })}
							>
								{section.label}
							</Text>
						)}
						{section.items.map((item) => (
							<NavItem
								key={keyOf(item)}
								item={item}
								current={current}
								collapsed={collapsed}
								onNavigate={onNavigate}
								linkStyles={getStyles("link")}
							/>
						))}
					</Box>
				);
			})}
		</Box>
	);
});

SidebarNav.classes = classes;
SidebarNav.displayName = "mantine-blocks/SidebarNav";
