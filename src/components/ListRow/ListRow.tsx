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
import type { ReactNode } from "react";
import classes from "./ListRow.module.css";

export type ListRowStylesNames = "root" | "section" | "body" | "label" | "description";

export interface ListRowProps extends BoxProps, StylesApiProps<ListRowFactory>, ElementProps<"div"> {
	/** The first line, cut when it doesn't fit */
	label: ReactNode;
	/** The second line, dimmed. Left out while it's empty. */
	description?: ReactNode;
	/** Before the lines, such as an avatar or an icon */
	leftSection?: ReactNode;
	/** After the lines, such as a badge, an amount or a time */
	rightSection?: ReactNode;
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
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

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
		<Box {...getStyles("root")} {...others}>
			{present(leftSection) && <div {...getStyles("section")}>{leftSection}</div>}

			<div {...getStyles("body")}>
				<div {...getStyles("label")}>{label}</div>
				{present(description) && <div {...getStyles("description")}>{description}</div>}
			</div>

			{present(rightSection) && <div {...getStyles("section")}>{rightSection}</div>}
		</Box>
	);
});

ListRow.classes = classes;
ListRow.displayName = "mantine-blocks/ListRow";
