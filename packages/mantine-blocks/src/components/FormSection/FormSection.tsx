import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Stack,
	type StylesApiProps,
	Text,
	Title,
	useProps,
	useStyles,
} from "@mantine/core";
import { type ReactNode, useId } from "react";
import classes from "./FormSection.module.css";

export type FormSectionStylesNames = "root" | "inner" | "header" | "title" | "description" | "body";

export interface FormSectionProps extends BoxProps, StylesApiProps<FormSectionFactory>, ElementProps<"div", "title"> {
	/** A level 2 heading, which names the group of fields */
	title: ReactNode;
	/** Shown under the title */
	description?: ReactNode;
	/** The fields */
	children?: ReactNode;
}

export type FormSectionFactory = Factory<{
	props: FormSectionProps;
	ref: HTMLDivElement;
	stylesNames: FormSectionStylesNames;
}>;

export const FormSection = factory<FormSectionFactory>((_props) => {
	"use memo";

	const props = useProps("FormSection", null, _props);
	const { title, description, children, classNames, className, style, styles, unstyled, vars, attributes, ...others } =
		props;

	const id = useId();

	const getStyles = useStyles<FormSectionFactory>({
		name: "FormSection",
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
		<Box
			role="group"
			aria-labelledby={`${id}-title`}
			aria-describedby={description ? `${id}-description` : undefined}
			{...getStyles("root")}
			{...others}
		>
			<div {...getStyles("inner")}>
				<div {...getStyles("header")}>
					<Title order={2} size="h5" id={`${id}-title`} {...getStyles("title")}>
						{title}
					</Title>
					{description && (
						<Text size="sm" c="dimmed" id={`${id}-description`} {...getStyles("description")}>
							{description}
						</Text>
					)}
				</div>

				<Stack {...getStyles("body")}>{children}</Stack>
			</div>
		</Box>
	);
});

FormSection.classes = classes;
FormSection.displayName = "mantine-blocks/FormSection";
