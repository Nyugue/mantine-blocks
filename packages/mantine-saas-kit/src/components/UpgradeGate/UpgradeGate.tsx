import {
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	EmptyState,
	type Factory,
	factory,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconLock } from "@tabler/icons-react";
import { useAsyncAction, useBlocksSettings } from "mantine-blocks";
import type { ReactNode } from "react";
import classes from "./UpgradeGate.module.css";

export type UpgradeGateStylesNames = "root" | "preview" | "gate" | "actions" | "button" | "error";

export interface UpgradeGateProps extends BoxProps, StylesApiProps<UpgradeGateFactory>, ElementProps<"div", "title"> {
	/** Whether the plan includes the feature. When it does, `children` render as they are. */
	allowed: boolean;
	/** The plan that includes the feature, such as "Business" */
	plan: string;
	/** The feature */
	children: ReactNode;
	/** Shows a link to upgrade, through the provider's `linkComponent`, in place of the button */
	upgradeHref?: string;
	/** Shows a button to upgrade. It may be async: the button stays pending and the gate shows the error if it throws. */
	onUpgrade?: () => unknown;
	/** Shows the feature behind the gate, faded and out of reach, so users see what they'd get @default false */
	withPreview?: boolean;
	/** @default (plan) => `Available on ${plan}` */
	title?: (plan: string) => ReactNode;
	/** @default "Upgrade your plan to use this feature." */
	description?: ReactNode;
	/** @default "Upgrade" */
	upgradeLabel?: string;
	/** Shown when `onUpgrade` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type UpgradeGateFactory = Factory<{
	props: UpgradeGateProps;
	ref: HTMLDivElement;
	stylesNames: UpgradeGateStylesNames;
}>;

const defaultProps = {
	withPreview: false,
	title: (plan: string) => `Available on ${plan}`,
	description: "Upgrade your plan to use this feature.",
	upgradeLabel: "Upgrade",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<UpgradeGateProps>;

export const UpgradeGate = factory<UpgradeGateFactory>((_props) => {
	"use memo";

	const props = useProps("UpgradeGate", defaultProps, _props);
	const {
		allowed,
		plan,
		children,
		upgradeHref,
		onUpgrade,
		withPreview,
		title,
		description,
		upgradeLabel,
		errorMessage,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<UpgradeGateFactory>({
		name: "UpgradeGate",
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

	const { linkComponent: Link } = useBlocksSettings();
	const { pending, failure, run } = useAsyncAction(errorMessage);

	if (allowed) {
		return children;
	}

	const button = upgradeHref ? (
		<Button variant="filled" renderRoot={(root) => <Link {...root} href={upgradeHref} />} {...getStyles("button")}>
			{upgradeLabel}
		</Button>
	) : (
		onUpgrade && (
			<Button variant="filled" loading={pending} onClick={() => run(onUpgrade)} {...getStyles("button")}>
				{upgradeLabel}
			</Button>
		)
	);

	return (
		<Box {...getStyles("root")} {...others}>
			{withPreview && (
				<Box inert {...getStyles("preview")}>
					{children}
				</Box>
			)}
			<EmptyState
				icon={<IconLock />}
				withIndicatorBackground
				title={title(plan)}
				description={description}
				{...getStyles("gate")}
			>
				{button && <EmptyState.Actions {...getStyles("actions")}>{button}</EmptyState.Actions>}
				{failure && (
					<Text size="sm" c="danger" role="alert" {...getStyles("error")}>
						{failure}
					</Text>
				)}
			</EmptyState>
		</Box>
	);
});

UpgradeGate.classes = classes;
UpgradeGate.displayName = "mantine-saas-kit/UpgradeGate";
