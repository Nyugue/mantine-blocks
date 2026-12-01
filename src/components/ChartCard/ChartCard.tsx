import { Anchor, type Factory, factory, Skeleton, Stack, useProps } from "@mantine/core";
import type { ReactNode } from "react";
import { IgnoredFilters, ignoredLabelDefault } from "../../shared/ignoredFilters";
import { useBlocksSettings } from "../../theme/BlocksProvider";
import { AsyncState } from "../AsyncState/AsyncState";
import { Panel } from "../Panel/Panel";

export interface ChartCardProps {
	/** A level 2 heading */
	title: ReactNode;
	/** Shown under the title */
	description?: ReactNode;
	/** The chart, such as an `AreaChart` from `@mantine/charts` */
	children?: ReactNode;
	/** Height of the chart, which the loading, error and empty states keep @default 240 */
	chartHeight?: number;
	/** Shows a skeleton in place of the chart */
	loading?: boolean;
	/** Shows the error with its message in place of the chart */
	error?: { message: string } | null;
	/** Adds a retry button to the error */
	onRetry?: () => void;
	/** Shows the empty state in place of the chart */
	empty?: boolean;
	/** The dashboard filters it doesn't follow, from `useFilters` */
	ignored?: string[];
	/** @default (fields) => <>Not filtered by {fields}</> */
	ignoredLabel?: (fields: string) => ReactNode;
	/** Adds a link next to the title, such as one from `filtersHref` that opens the list page on the same filters */
	href?: string;
	/** @default "View all" */
	linkLabel?: ReactNode;
}

export type ChartCardFactory = Factory<{
	props: ChartCardProps;
}>;

const defaultProps = {
	chartHeight: 240,
	ignoredLabel: ignoredLabelDefault,
	linkLabel: "View all",
} satisfies Partial<ChartCardProps>;

export const ChartCard = factory<ChartCardFactory>((_props) => {
	"use memo";

	const {
		title,
		description,
		children,
		chartHeight,
		loading,
		error,
		onRetry,
		empty,
		ignored,
		ignoredLabel,
		href,
		linkLabel,
	} = useProps("ChartCard", defaultProps, _props);

	const { linkComponent: Link } = useBlocksSettings();

	return (
		<Panel
			title={title}
			description={description}
			actions={
				(ignored?.length || href) && (
					<>
						<IgnoredFilters fields={ignored} label={ignoredLabel} />
						{href && (
							<Anchor size="sm" renderRoot={(root) => <Link {...root} href={href} />}>
								{linkLabel}
							</Anchor>
						)}
					</>
				)
			}
		>
			<Stack mih={chartHeight} justify="center">
				<AsyncState
					loading={loading}
					skeleton={<Skeleton h={chartHeight} aria-busy />}
					error={error}
					onRetry={onRetry}
					empty={empty}
				>
					{children}
				</AsyncState>
			</Stack>
		</Panel>
	);
});

ChartCard.displayName = "mantine-blocks/ChartCard";
