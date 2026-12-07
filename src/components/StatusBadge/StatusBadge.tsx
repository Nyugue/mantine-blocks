import { Badge, type BadgeProps, type ElementProps, type Factory, factory, useProps } from "@mantine/core";
import type { ReactNode } from "react";
import { humanize } from "../../core/filters";
import { useBlocksSettings } from "../../theme/BlocksProvider";

export interface StatusBadgeProps extends Omit<BadgeProps, "color">, ElementProps<"div", "color"> {
	/** Group of statuses in `BlocksProvider`'s `statuses`, such as an entity */
	namespace: string;
	/** Shown in words when there are no children: "timed_out" reads "Timed out". Neutral when its namespace lacks it. */
	value: string | number;
	/** The label, such as a translated name, in place of `value` */
	children?: ReactNode;
}

export type StatusBadgeFactory = Factory<{
	props: StatusBadgeProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	variant: "light",
	tt: "uppercase",
	fw: 500,
} satisfies Partial<StatusBadgeProps>;

export const StatusBadge = factory<StatusBadgeFactory>((_props) => {
	"use memo";

	const { namespace, value, children, ...others } = useProps("StatusBadge", defaultProps, _props);
	const { statuses } = useBlocksSettings();
	const colours = statuses[namespace];
	const color = typeof colours === "function" ? colours(value) : colours?.[value];

	return (
		<Badge color={color ?? "neutral"} {...others}>
			{children ?? humanize(String(value))}
		</Badge>
	);
});

StatusBadge.displayName = "mantine-blocks/StatusBadge";
