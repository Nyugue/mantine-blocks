import {
	Alert,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Group,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconFlask, IconUserShield } from "@tabler/icons-react";
import type { ReactNode } from "react";
import type { Tone } from "../../theme/createTheme";
import classes from "./SystemBanner.module.css";

export type SystemBannerKind = "impersonation" | "environment";

export type SystemBannerStylesNames = "root" | "inner" | "message" | "action";

export interface SystemBannerProps extends BoxProps, StylesApiProps<SystemBannerFactory>, ElementProps<"div", "title"> {
	/** Impersonation is filled, so staff can't miss that they act as someone else; an environment, such as staging, is light */
	kind: SystemBannerKind;
	/** The message */
	children: ReactNode;
	/** At the end, such as a button to stop impersonating */
	action?: ReactNode;
	/** @default a user with a shield for impersonation, a flask for an environment */
	icon?: ReactNode;
}

export type SystemBannerFactory = Factory<{
	props: SystemBannerProps;
	ref: HTMLDivElement;
	stylesNames: SystemBannerStylesNames;
}>;

const looks: Record<SystemBannerKind, { tone: Tone; variant: "filled" | "light"; icon: ReactNode }> = {
	impersonation: { tone: "danger", variant: "filled", icon: <IconUserShield size="1.25em" aria-hidden /> },
	environment: { tone: "info", variant: "light", icon: <IconFlask size="1.25em" aria-hidden /> },
};

export const SystemBanner = factory<SystemBannerFactory>((_props) => {
	"use memo";

	const props = useProps("SystemBanner", null, _props);
	const { kind, children, action, icon, classNames, className, style, styles, unstyled, vars, attributes, ...others } =
		props;

	const getStyles = useStyles<SystemBannerFactory>({
		name: "SystemBanner",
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

	const look = looks[kind];

	return (
		<Alert
			role="status"
			color={look.tone}
			variant={look.variant}
			icon={icon ?? look.icon}
			radius={0}
			py="xs"
			{...getStyles("root")}
			{...others}
		>
			<Group gap="sm" justify="space-between" wrap="nowrap" {...getStyles("inner")}>
				<Text size="sm" inherit {...getStyles("message")}>
					{children}
				</Text>
				{action && <div {...getStyles("action")}>{action}</div>}
			</Group>
		</Alert>
	);
});

SystemBanner.classes = classes;
SystemBanner.displayName = "mantine-blocks/SystemBanner";
