import {
	Anchor,
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	type StylesApiProps,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconArrowLeft } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { useBlocksSettings } from "../../theme/BlocksProvider";
import { currentItem, SidebarNav, type SidebarNavProps, type SidebarNavSection } from "../SidebarNav/SidebarNav";
import classes from "./SettingsLayout.module.css";

export type SettingsLayoutStylesNames = "root" | "body" | "nav" | "content" | "back";

export interface SettingsLayoutProps
	extends BoxProps,
		StylesApiProps<SettingsLayoutFactory>,
		ElementProps<"div", "title"> {
	/** The settings pages, as for `SidebarNav` */
	sections: SidebarNavSection[];
	/** The current page's path, from your router */
	currentPath?: string;
	/** Runs when a link is clicked, the one back to the list included */
	onNavigate?: SidebarNavProps["onNavigate"];
	/** The settings' own path. On a narrow screen it lists the pages, and each page links back to it. */
	backHref: string;
	/** The current page */
	children?: ReactNode;
	/** Names the navigation and the link back to it @default "Settings" */
	backLabel?: string;
}

export type SettingsLayoutFactory = Factory<{
	props: SettingsLayoutProps;
	ref: HTMLDivElement;
	stylesNames: SettingsLayoutStylesNames;
}>;

const defaultProps = {
	backLabel: "Settings",
} satisfies Partial<SettingsLayoutProps>;

export const SettingsLayout = factory<SettingsLayoutFactory>((_props) => {
	"use memo";

	const props = useProps("SettingsLayout", defaultProps, _props);
	const {
		sections,
		currentPath,
		onNavigate,
		backHref,
		children,
		backLabel,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
		...others
	} = props;

	const getStyles = useStyles<SettingsLayoutFactory>({
		name: "SettingsLayout",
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

	const { linkComponent: Link } = useBlocksSettings();
	const selected = currentItem(sections, currentPath) !== undefined;

	return (
		<Box data-selected={selected || undefined} {...getStyles("root")} {...others}>
			<div {...getStyles("body")}>
				<div data-report-hidden {...getStyles("nav")}>
					<SidebarNav sections={sections} currentPath={currentPath} onNavigate={onNavigate} label={backLabel} />
				</div>

				<div {...getStyles("content")}>
					<Anchor
						size="sm"
						{...getStyles("back")}
						renderRoot={(root) => <Link {...root} href={backHref} />}
						onClick={(event) => onNavigate?.({ label: backLabel, href: backHref }, event)}
					>
						<IconArrowLeft size="1em" aria-hidden />
						{backLabel}
					</Anchor>
					{children}
				</div>
			</div>
		</Box>
	);
});

SettingsLayout.classes = classes;
SettingsLayout.displayName = "mantine-blocks/SettingsLayout";
