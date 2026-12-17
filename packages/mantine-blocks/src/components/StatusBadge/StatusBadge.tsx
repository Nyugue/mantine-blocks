import {
	Badge,
	type BadgeProps,
	type ElementProps,
	type Factory,
	factory,
	type MantineColor,
	useProps,
} from "@mantine/core";
import type { ReactNode } from "react";
import { humanize } from "../../core/filters";
import { useStatusColor } from "../../hooks/useStatusColor";

export interface StatusBadgeProps extends Omit<BadgeProps, "color">, ElementProps<"div", "color"> {
	/** Group of statuses in `BlocksProvider`'s `statuses`, such as an entity */
	namespace?: string;
	/** Each status's colour when `BlocksProvider`'s `statuses` lacks it, such as a block's own */
	colors?: Partial<Record<string, MantineColor>>;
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
} satisfies Partial<StatusBadgeProps>;

export const StatusBadge = factory<StatusBadgeFactory>((_props) => {
	"use memo";

	const { namespace, colors, value, children, ...others } = useProps("StatusBadge", defaultProps, _props);
	const color = useStatusColor(namespace, colors)(value);

	return (
		<Badge color={color ?? "neutral"} {...others} mod={[{ status: true }, others.mod]}>
			{children ?? humanize(String(value))}
		</Badge>
	);
});

StatusBadge.displayName = "mantine-blocks/StatusBadge";
