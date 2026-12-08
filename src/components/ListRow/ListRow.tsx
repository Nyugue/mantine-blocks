import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	type StylesApiProps,
	useProps,
	useStyles,
} from "@mantine/core";
import { cloneElement, type ReactElement, type ReactNode, useId } from "react";
import classes from "./ListRow.module.css";

export type ListRowStylesNames = "root" | "section" | "body" | "label" | "description";

type Control = ReactElement<{ "aria-label"?: string; "aria-labelledby"?: string; "aria-describedby"?: string }>;

export interface ListRowProps extends BoxProps, StylesApiProps<ListRowFactory>, ElementProps<"div"> {
	/** The first line, cut when it doesn't fit */
	label: ReactNode;
	/** The second line, dimmed. Left out while it's empty. */
	description?: ReactNode;
	/** Before the lines, such as an avatar or an icon */
	leftSection?: ReactNode;
	/** After the lines, such as a badge, an amount or a time */
	rightSection?: ReactNode;
	/** One short control at the end, such as a `Switch`, a `Select` or a button, which makes the row a setting: the label names the control unless it has its own `aria-label`, the description describes it, and both lines wrap */
	children?: Control;
}

export type ListRowFactory = Factory<{
	props: ListRowProps;
	ref: HTMLDivElement;
	stylesNames: ListRowStylesNames;
}>;

const present = (node: ReactNode) => node != null && node !== false && node !== "";

export const ListRow = factory<ListRowFactory>((_props) => {
	"use memo";

	const props = useProps("ListRow", null, _props);
	const {
		label,
		description,
		leftSection,
		rightSection,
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

	const id = useId();
	const own = children?.props;

	const getStyles = useStyles<ListRowFactory>({
		name: "ListRow",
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
		<Box {...getStyles("root")} mod={{ control: Boolean(children) }} {...others}>
			{present(leftSection) && <div {...getStyles("section")}>{leftSection}</div>}

			<div {...getStyles("body")}>
				<div id={`${id}-label`} {...getStyles("label")}>
					{label}
				</div>
				{present(description) && (
					<div id={`${id}-description`} {...getStyles("description")}>
						{description}
					</div>
				)}
			</div>

			{present(rightSection) && <div {...getStyles("section")}>{rightSection}</div>}

			{children && own && (
				<div {...getStyles("section")}>
					{cloneElement(children, {
						"aria-labelledby": own["aria-label"] || own["aria-labelledby"] ? own["aria-labelledby"] : `${id}-label`,
						"aria-describedby":
							[own["aria-describedby"], present(description) && `${id}-description`].filter(Boolean).join(" ") ||
							undefined,
					})}
				</div>
			)}
		</Box>
	);
});

ListRow.classes = classes;
ListRow.displayName = "mantine-blocks/ListRow";
