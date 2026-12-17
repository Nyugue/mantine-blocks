import {
	Box,
	type BoxProps,
	Card,
	type CardProps,
	type CompoundStylesApiProps,
	createSafeContext,
	createVarsResolver,
	type ElementProps,
	type Factory,
	factory,
	type GetStylesApi,
	getSpacing,
	type MantineSpacing,
	type StylesApiProps,
	Text,
	Title,
	useProps,
	useStyles,
} from "@mantine/core";
import type { ReactNode } from "react";
import { InPanelContext } from "../../hooks/useWithBorder";
import classes from "./Panel.module.css";

export type PanelStylesNames = "root" | "header" | "title" | "description" | "actions" | "body" | "footer";

export type PanelCssVariables = {
	root: "--panel-body-padding";
};

export interface PanelProps
	extends BoxProps,
		Pick<CardProps, "padding" | "radius" | "shadow">,
		StylesApiProps<PanelFactory>,
		ElementProps<"div", "title"> {
	/** @default true */
	withBorder?: boolean;
	/** A level 2 heading */
	title?: ReactNode;
	/** Shown under the title */
	description?: ReactNode;
	/** Buttons or menus next to the title */
	actions?: ReactNode;
	/** Replaces the title, the description and the actions, for a toolbar */
	header?: ReactNode;
	/** With a height, the body scrolls between a compact header and the footer, which stay in place */
	scrollable?: boolean;
	/** Inline padding of the body. With `0`, the body runs edge to edge under a line, as for a table. @default the card's padding */
	bodyPadding?: MantineSpacing;
	/** The body, with `Panel.Footer` last */
	children?: ReactNode;
}

export type PanelFactory = Factory<{
	props: PanelProps;
	ref: HTMLDivElement;
	stylesNames: PanelStylesNames;
	vars: PanelCssVariables;
	staticComponents: { Footer: typeof PanelFooter };
}>;

export interface PanelFooterProps extends BoxProps, CompoundStylesApiProps<PanelFooterFactory>, ElementProps<"div"> {}

export type PanelFooterFactory = Factory<{
	props: PanelFooterProps;
	ref: HTMLDivElement;
	stylesNames: PanelStylesNames;
	compound: true;
}>;

const [PanelContext, usePanelContext] = createSafeContext<GetStylesApi<PanelFactory>>(
	"Panel.Footer must be inside a Panel",
);

const defaultProps = {
	withBorder: true,
} satisfies Partial<PanelProps>;

const varsResolver = createVarsResolver<PanelFactory>((_, { bodyPadding }) => ({
	root: { "--panel-body-padding": bodyPadding === undefined ? undefined : getSpacing(bodyPadding) },
}));

export const Panel = factory<PanelFactory>((_props) => {
	"use memo";

	const props = useProps("Panel", defaultProps, _props);
	const {
		title,
		description,
		actions,
		header,
		scrollable,
		bodyPadding,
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

	const getStyles = useStyles<PanelFactory>({
		name: "Panel",
		classes,
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
		varsResolver,
	});

	return (
		<PanelContext value={getStyles}>
			<Card {...getStyles("root")} mod={{ scrollable }} {...others}>
				{(header || title || description || actions) && (
					<div {...getStyles("header")}>
						{header ?? (
							<>
								<Title order={2} size={scrollable ? "h6" : "h5"} {...getStyles("title")}>
									{title}
								</Title>
								{description && (
									<Text size="sm" c="dimmed" {...getStyles("description")}>
										{description}
									</Text>
								)}
								{actions && <div {...getStyles("actions")}>{actions}</div>}
							</>
						)}
					</div>
				)}

				<Box {...getStyles("body")} mod={{ "edge-to-edge": bodyPadding === 0 || bodyPadding === "0" }}>
					<InPanelContext value>{children}</InPanelContext>
				</Box>
			</Card>
		</PanelContext>
	);
});

const PanelFooter = factory<PanelFooterFactory>((_props) => {
	"use memo";

	const { classNames, className, style, styles, vars, ...others } = useProps("PanelFooter", null, _props);

	const getStyles = usePanelContext();

	return <Box {...getStyles("footer", { className, style, styles, classNames })} {...others} />;
});

PanelFooter.classes = classes;
PanelFooter.displayName = "mantine-blocks/PanelFooter";

Panel.classes = classes;
Panel.displayName = "mantine-blocks/Panel";
Panel.Footer = PanelFooter;
