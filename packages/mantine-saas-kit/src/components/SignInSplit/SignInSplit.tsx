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
import classes from "./SignInSplit.module.css";

export type SignInSplitStylesNames = "root" | "main" | "logo" | "content" | "footer" | "aside";

export interface SignInSplitProps extends BoxProps, StylesApiProps<SignInSplitFactory>, ElementProps<"div"> {
	/** The card, such as a `SignInCard`, centred on its side */
	children: ReactNode;
	/** The app's logo, above the card */
	logo?: ReactNode;
	/** The app's own content beside the card, such as a testimonial, an image or a screenshot. It's hidden on small screens. */
	aside?: ReactNode;
	/** @default "right" */
	asidePosition?: "left" | "right";
	/** Under the card, such as links to the terms and the privacy policy */
	footer?: ReactNode;
}

export type SignInSplitFactory = Factory<{
	props: SignInSplitProps;
	ref: HTMLDivElement;
	stylesNames: SignInSplitStylesNames;
}>;

const defaultProps = {
	asidePosition: "right",
} satisfies Partial<SignInSplitProps>;

export const SignInSplit = factory<SignInSplitFactory>((_props) => {
	"use memo";

	const props = useProps("SignInSplit", defaultProps, _props);
	const {
		children,
		logo,
		aside,
		asidePosition,
		footer,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<SignInSplitFactory>({
		name: "SignInSplit",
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
		<Box {...getStyles("root")} mod={{ "aside-position": asidePosition }} {...others}>
			<main {...getStyles("main")}>
				{logo && <div {...getStyles("logo")}>{logo}</div>}
				<div {...getStyles("content")}>{children}</div>
				{footer && <footer {...getStyles("footer")}>{footer}</footer>}
			</main>

			{aside && <aside {...getStyles("aside")}>{aside}</aside>}
		</Box>
	);
});

SignInSplit.classes = classes;
SignInSplit.displayName = "mantine-saas-kit/SignInSplit";
