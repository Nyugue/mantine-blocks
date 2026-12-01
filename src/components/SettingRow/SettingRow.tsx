import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Input,
	type StylesApiProps,
	useProps,
	useStyles,
} from "@mantine/core";
import { cloneElement, type ReactElement, type ReactNode, useId } from "react";
import classes from "./SettingRow.module.css";

export type SettingRowStylesNames = "root" | "body" | "title" | "description" | "control";

type Control = ReactElement<{ "aria-label"?: string; "aria-labelledby"?: string; "aria-describedby"?: string }>;

export interface SettingRowProps extends BoxProps, StylesApiProps<SettingRowFactory>, ElementProps<"div", "title"> {
	/** What the setting does, which names the control */
	title: ReactNode;
	/** Shown under the title, and describes the control */
	description?: ReactNode;
	/** One short control, such as a `Switch`, a `Select` or a button. Its own `aria-label` replaces the title as its name. */
	children: Control;
}

export type SettingRowFactory = Factory<{
	props: SettingRowProps;
	ref: HTMLDivElement;
	stylesNames: SettingRowStylesNames;
}>;

export const SettingRow = factory<SettingRowFactory>((_props) => {
	"use memo";

	const props = useProps("SettingRow", null, _props);
	const { title, description, children, classNames, className, style, styles, unstyled, vars, attributes, ...others } =
		props;

	const id = useId();
	const own = children.props;

	const getStyles = useStyles<SettingRowFactory>({
		name: "SettingRow",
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
			<div {...getStyles("body")}>
				<Input.Label labelElement="div" id={`${id}-title`} {...getStyles("title")}>
					{title}
				</Input.Label>
				{description && (
					<Input.Description id={`${id}-description`} {...getStyles("description")}>
						{description}
					</Input.Description>
				)}
			</div>

			<div {...getStyles("control")}>
				{cloneElement(children, {
					"aria-labelledby": own["aria-label"] || own["aria-labelledby"] ? own["aria-labelledby"] : `${id}-title`,
					"aria-describedby":
						[own["aria-describedby"], description && `${id}-description`].filter(Boolean).join(" ") || undefined,
				})}
			</div>
		</Box>
	);
});

SettingRow.classes = classes;
SettingRow.displayName = "mantine-blocks/SettingRow";
