import { Alert, type BoxProps, type ElementProps, type Factory, factory, Group, Text, useProps } from "@mantine/core";
import { IconFlask, IconUserShield } from "@tabler/icons-react";
import type { ReactNode } from "react";
import type { Tone } from "../../theme/createTheme";
import classes from "./SystemBanner.module.css";

export type SystemBannerKind = "impersonation" | "environment";

export interface SystemBannerProps extends BoxProps, ElementProps<"div", "title"> {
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
}>;

const looks: Record<SystemBannerKind, { tone: Tone; variant: "filled" | "light"; icon: ReactNode }> = {
	impersonation: { tone: "danger", variant: "filled", icon: <IconUserShield size="1.25em" aria-hidden /> },
	environment: { tone: "info", variant: "light", icon: <IconFlask size="1.25em" aria-hidden /> },
};

export const SystemBanner = factory<SystemBannerFactory>((_props) => {
	"use memo";

	const { kind, children, action, icon, ...others } = useProps("SystemBanner", null, _props);
	const look = looks[kind];

	return (
		<Alert
			role="status"
			color={look.tone}
			variant={look.variant}
			icon={icon ?? look.icon}
			radius={0}
			py="xs"
			classNames={{ root: classes.root }}
			{...others}
		>
			<Group gap="sm" justify="space-between" wrap="nowrap">
				<Text size="sm" inherit>
					{children}
				</Text>
				{action && <div className={classes.action}>{action}</div>}
			</Group>
		</Alert>
	);
});

SystemBanner.displayName = "mantine-blocks/SystemBanner";
