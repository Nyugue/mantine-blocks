import {
	Alert,
	type BoxProps,
	Button,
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
import { isValidElement, type ReactNode } from "react";
import { useAsyncAction } from "../../shared/asyncAction";
import { linkRoot } from "../../shared/linkRoot";
import { useBlocksSettings } from "../../theme/BlocksProvider";
import type { Tone } from "../../theme/createTheme";
import classes from "./SystemBanner.module.css";

export type SystemBannerKind = "impersonation" | "environment";

export type SystemBannerAction =
	| { label: string; href: string; target?: string; run?: never }
	| { label: string; run: () => unknown; href?: never; target?: never };

export type SystemBannerStylesNames = "root" | "inner" | "message" | "action" | "error";

export interface SystemBannerProps extends BoxProps, StylesApiProps<SystemBannerFactory>, ElementProps<"div", "title"> {
	/** Impersonation is filled, so staff can't miss that they act as someone else; an environment, such as staging, is light. Without it, the banner is light. */
	kind?: SystemBannerKind;
	/** @default "danger" for impersonation, "info" otherwise */
	tone?: Tone;
	/** The message */
	children: ReactNode;
	/** At the end, such as a button to stop impersonating: `{ label, run }` or `{ label, href }` for a button in the banner's tone, or any content. `run` may be async: the button stays pending, and the banner shows the error if it throws. */
	action?: SystemBannerAction | ReactNode;
	/** Shown when the action's `run` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
	__staticSelector?: string;
	/** @default a user with a shield for impersonation, a flask for an environment, none otherwise */
	icon?: ReactNode;
}

export type SystemBannerFactory = Factory<{
	props: SystemBannerProps;
	ref: HTMLDivElement;
	stylesNames: SystemBannerStylesNames;
}>;

const looks: Record<SystemBannerKind | "default", { tone: Tone; variant: "filled" | "light"; icon?: ReactNode }> = {
	impersonation: { tone: "danger", variant: "filled", icon: <IconUserShield size="1.25em" aria-hidden /> },
	environment: { tone: "info", variant: "light", icon: <IconFlask size="1.25em" aria-hidden /> },
	default: { tone: "info", variant: "light" },
};

const defaultProps = {
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<SystemBannerProps>;

const isAction = (action: SystemBannerProps["action"]): action is SystemBannerAction =>
	typeof action === "object" && action !== null && !isValidElement(action) && "label" in action;

export const SystemBanner = factory<SystemBannerFactory>((_props) => {
	"use memo";

	const props = useProps("SystemBanner", defaultProps, _props);
	const {
		kind,
		tone,
		children,
		action,
		errorMessage,
		icon,
		__staticSelector,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<SystemBannerFactory>({
		name: ["SystemBanner", __staticSelector],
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

	const look = looks[kind ?? "default"];
	const color = tone ?? look.tone;
	const { linkComponent } = useBlocksSettings();
	const { pending, failure, run } = useAsyncAction(errorMessage);

	const end = isAction(action) ? (
		<Button
			size="compact-sm"
			color={color}
			variant={look.variant === "filled" ? "white" : "filled"}
			loading={pending}
			renderRoot={linkRoot(linkComponent, action)}
			onClick={action.run && (() => run(action.run))}
		>
			{action.label}
		</Button>
	) : (
		action
	);

	return (
		<Alert
			role="status"
			color={color}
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
					{failure && (
						<Text span inherit fw={500} display="block" role="alert" {...getStyles("error")}>
							{failure}
						</Text>
					)}
				</Text>
				{end && <div {...getStyles("action")}>{end}</div>}
			</Group>
		</Alert>
	);
});

SystemBanner.classes = classes;
SystemBanner.displayName = "mantine-blocks/SystemBanner";
