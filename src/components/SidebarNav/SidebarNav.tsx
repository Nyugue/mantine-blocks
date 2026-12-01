import {
	Badge,
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	NavLink,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { type CSSProperties, type MouseEvent, type ReactNode, useId } from "react";
import { formatNumber } from "../../core/format";
import { useBlocksSettings, useFormatSettings } from "../../theme/BlocksProvider";
import classes from "./SidebarNav.module.css";

export interface SidebarNavItem {
	label: string;
	/** Rendered through the provider's `linkComponent`. A group with `items` has none. */
	href?: string;
	icon?: ReactNode;
	/** A count shown after the label, such as unread messages */
	badge?: number;
	/** Makes the item a group that opens to show these */
	items?: SidebarNavItem[];
}

export interface SidebarNavSection {
	/** Shown above the items, and names them for screen readers */
	label?: string;
	items: SidebarNavItem[];
}

export type SidebarNavStylesNames = "root" | "section" | "sectionLabel" | "link";

export interface SidebarNavProps extends BoxProps, StylesApiProps<SidebarNavFactory>, ElementProps<"nav"> {
	sections: SidebarNavSection[];
	/** The current page's path, from your router. The item whose `href` is its longest prefix is the current page. */
	currentPath?: string;
	/** Runs when a link is clicked, such as to close the navigation on a phone */
	onNavigate?: (item: SidebarNavItem, event: MouseEvent<HTMLElement>) => void;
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

const contains = (item: SidebarNavItem, target: SidebarNavItem | undefined): boolean =>
	item === target || (item.items?.some((child) => contains(child, target)) ?? false);

const keyOf = (item: SidebarNavItem) => item.href ?? item.label;

interface NavItemProps {
	item: SidebarNavItem;
	current: SidebarNavItem | undefined;
	onNavigate: SidebarNavProps["onNavigate"];
	linkStyles: { className?: string; style?: CSSProperties };
}

function NavItem({ item, current, onNavigate, linkStyles }: NavItemProps) {
	const { linkComponent: Link } = useBlocksSettings();
	const [{ locale }] = useFormatSettings();

	if (item.items) {
		return (
			<NavLink
				component="button"
				type="button"
				label={item.label}
				leftSection={item.icon}
				defaultOpened={contains(item, current)}
				{...linkStyles}
			>
				{item.items.map((child) => (
					<NavItem key={keyOf(child)} item={child} current={current} onNavigate={onNavigate} linkStyles={linkStyles} />
				))}
			</NavLink>
		);
	}

	const active = item === current;

	return (
		<NavLink
			label={item.label}
			leftSection={item.icon}
			rightSection={
				item.badge !== undefined && (
					<Badge size="sm" variant="light" color="neutral">
						{formatNumber(item.badge, { locale, compact: true })}
					</Badge>
				)
			}
			active={active}
			aria-current={active ? "page" : undefined}
			onClick={(event) => onNavigate?.(item, event)}
			renderRoot={(root) => <Link {...root} href={item.href} />}
			{...linkStyles}
		/>
	);
}

export const SidebarNav = factory<SidebarNavFactory>((_props) => {
	"use memo";

	const props = useProps("SidebarNav", defaultProps, _props);
	const {
		sections,
		currentPath,
		onNavigate,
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

	const id = useId();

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

	const matches = (href: string | undefined) =>
		href !== undefined && currentPath !== undefined && (currentPath === href || currentPath.startsWith(`${href}/`));

	const current = sections
		.flatMap((section) => links(section.items))
		.filter((item) => matches(item.href))
		.sort((first, second) => (second.href ?? "").length - (first.href ?? "").length)[0];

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
						{section.label && (
							<Text id={labelId} size="xs" fw={600} c="dimmed" {...getStyles("sectionLabel")}>
								{section.label}
							</Text>
						)}
						{section.items.map((item) => (
							<NavItem
								key={keyOf(item)}
								item={item}
								current={current}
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
