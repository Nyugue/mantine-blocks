import {
	Box,
	type BoxProps,
	Card,
	type CardProps,
	type CompoundStylesApiProps,
	createSafeContext,
	type ElementProps,
	type Factory,
	factory,
	type GetStylesApi,
	type StylesApiProps,
	Text,
	Title,
	useProps,
	useStyles,
} from "@mantine/core";
import type { ReactNode } from "react";
import classes from "./Panel.module.css";

export type PanelStylesNames = "root" | "header" | "title" | "description" | "actions" | "footer";

export interface PanelProps
	extends BoxProps,
		Pick<CardProps, "padding" | "radius" | "shadow">,
		StylesApiProps<PanelFactory>,
		ElementProps<"div", "title"> {
	/** @default true */
	withBorder?: boolean;
	/** A level 2 heading */
	title: ReactNode;
	/** Shown under the title */
	description?: ReactNode;
	/** Buttons or menus next to the title */
	actions?: ReactNode;
	/** Mantine's `Card.Section` runs edge to edge, and `Panel.Footer` goes last */
	children?: ReactNode;
}

export type PanelFactory = Factory<{
	props: PanelProps;
	ref: HTMLDivElement;
	stylesNames: PanelStylesNames;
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

export const Panel = factory<PanelFactory>((_props) => {
	const props = useProps("Panel", defaultProps, _props);
	const {
		title,
		description,
		actions,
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
	});

	return (
		<PanelContext value={getStyles}>
			<Card {...getStyles("root")} {...others}>
				<div {...getStyles("header")}>
					<Title order={2} size="h5" {...getStyles("title")}>
						{title}
					</Title>
					{description && (
						<Text size="sm" c="dimmed" {...getStyles("description")}>
							{description}
						</Text>
					)}
					{actions && <div {...getStyles("actions")}>{actions}</div>}
				</div>

				{children}
			</Card>
		</PanelContext>
	);
});

/** A border, then a row such as a save button */
const PanelFooter = factory<PanelFooterFactory>((_props) => {
	const { classNames, className, style, styles, vars, ...others } = useProps("PanelFooter", null, _props);
	const getStyles = usePanelContext();

	return <Box {...getStyles("footer", { className, style, styles, classNames })} {...others} />;
});

PanelFooter.classes = classes;
PanelFooter.displayName = "mantine-blocks/PanelFooter";

Panel.classes = classes;
Panel.displayName = "mantine-blocks/Panel";
Panel.Footer = PanelFooter;
