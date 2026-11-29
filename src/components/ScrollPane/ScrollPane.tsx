import {
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Paper,
	type PaperProps,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import type { ReactNode } from "react";
import classes from "./ScrollPane.module.css";

export type ScrollPaneStylesNames = "root" | "header" | "title" | "actions" | "body" | "footer";

export interface ScrollPaneProps
	extends BoxProps,
		Pick<PaperProps, "radius" | "shadow">,
		StylesApiProps<ScrollPaneFactory>,
		ElementProps<"div", "title"> {
	/** @default true */
	withBorder?: boolean;
	/** A level 2 heading */
	title?: ReactNode;
	/** Buttons or menus at the end of the header */
	actions?: ReactNode;
	/** Replaces the title and actions, for a toolbar */
	header?: ReactNode;
	/** Stays under the content, which scrolls */
	footer?: ReactNode;
}

export type ScrollPaneFactory = Factory<{
	props: ScrollPaneProps;
	ref: HTMLDivElement;
	stylesNames: ScrollPaneStylesNames;
}>;

const defaultProps = {
	withBorder: true,
} satisfies Partial<ScrollPaneProps>;

export const ScrollPane = factory<ScrollPaneFactory>((_props) => {
	const props = useProps("ScrollPane", defaultProps, _props);
	const {
		title,
		actions,
		header,
		footer,
		children,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<ScrollPaneFactory>({
		name: "ScrollPane",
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

	return (
		<Paper {...getStyles("root")} {...others}>
			{(header || title || actions) && (
				<div {...getStyles("header")}>
					{header ?? (
						<>
							<Text component="h2" size="sm" fw={600} truncate {...getStyles("title")}>
								{title}
							</Text>
							{actions && <div {...getStyles("actions")}>{actions}</div>}
						</>
					)}
				</div>
			)}

			<div {...getStyles("body")}>{children}</div>

			{footer && <div {...getStyles("footer")}>{footer}</div>}
		</Paper>
	);
});

ScrollPane.classes = classes;
ScrollPane.displayName = "mantine-blocks/ScrollPane";
