import { Badge, type BadgeProps, type ElementProps, type Factory, factory, useProps } from "@mantine/core";
import { useBlocksSettings } from "../../theme/BlocksProvider";

export interface StatusBadgeProps extends Omit<BadgeProps, "color">, ElementProps<"div", "color"> {
	/** Group of statuses in `BlocksProvider`'s `statuses`, such as an entity */
	namespace: string;
	/** Shown when there are no children. Neutral when its namespace lacks it. */
	value: string | number;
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

	return (
		<Badge color={statuses[namespace]?.[value] ?? "neutral"} {...others}>
			{children ?? value}
		</Badge>
	);
});

StatusBadge.displayName = "mantine-blocks/StatusBadge";
