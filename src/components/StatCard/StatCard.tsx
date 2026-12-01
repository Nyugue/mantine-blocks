import {
	type BoxProps,
	Card,
	type ElementProps,
	type Factory,
	factory,
	Skeleton,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import type { ReactNode } from "react";
import { IgnoredFilters, ignoredLabelDefault } from "../../shared/ignoredFilters";
import { useBlocksSettings } from "../../theme/BlocksProvider";
import { PercentDelta } from "../PercentDelta/PercentDelta";
import classes from "./StatCard.module.css";

export type StatCardStylesNames = "root" | "label" | "value" | "delta" | "ignored";

export interface StatCardProps extends BoxProps, StylesApiProps<StatCardFactory>, ElementProps<"div"> {
	/** What it measures, such as "Revenue" */
	label: ReactNode;
	/** The number, formatted, such as a `MoneyText` */
	value: ReactNode;
	/** The change from the previous period as a fraction, from `percentChange` */
	delta?: number | null;
	/** Which direction is good news, in the success tone @default "up" */
	goodWhen?: "up" | "down";
	/** After the delta, such as "vs previous period" */
	deltaLabel?: ReactNode;
	/** Shows skeletons in place of the value and the delta */
	loading?: boolean;
	/** The dashboard filters it doesn't follow, from `useFilters` */
	ignored?: string[];
	/** @default (fields) => <>Not filtered by {fields}</> */
	ignoredLabel?: (fields: string) => ReactNode;
	/** Makes the card a link, such as one from `filtersHref` that opens the list page on the same filters */
	href?: string;
	/** @default true */
	withBorder?: boolean;
}

export type StatCardFactory = Factory<{
	props: StatCardProps;
	ref: HTMLDivElement;
	stylesNames: StatCardStylesNames;
}>;

const defaultProps = {
	goodWhen: "up",
	ignoredLabel: ignoredLabelDefault,
	withBorder: true,
} satisfies Partial<StatCardProps>;

export const StatCard = factory<StatCardFactory>((_props) => {
	"use memo";

	const props = useProps("StatCard", defaultProps, _props);
	const {
		label,
		value,
		delta,
		goodWhen,
		deltaLabel,
		loading,
		ignored,
		ignoredLabel,
		href,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const { linkComponent: Link } = useBlocksSettings();

	const getStyles = useStyles<StatCardFactory>({
		name: "StatCard",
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
		<Card
			{...getStyles("root")}
			renderRoot={href === undefined ? undefined : (root) => <Link {...root} href={href} />}
			mod={{ link: href !== undefined }}
			aria-busy={loading || undefined}
			{...others}
		>
			<Text size="sm" c="dimmed" {...getStyles("label")}>
				{label}
			</Text>

			<Skeleton visible={loading === true} w={loading ? "60%" : undefined}>
				<div {...getStyles("value")}>{value}</div>
			</Skeleton>

			{(delta != null || deltaLabel !== undefined) && (
				<Skeleton visible={loading === true} w={loading ? "40%" : undefined}>
					<Text size="sm" {...getStyles("delta")}>
						<PercentDelta value={delta} goodWhen={goodWhen} />{" "}
						<Text span inherit c="dimmed">
							{deltaLabel}
						</Text>
					</Text>
				</Skeleton>
			)}

			<IgnoredFilters fields={ignored} label={ignoredLabel} {...getStyles("ignored")} />
		</Card>
	);
});

StatCard.classes = classes;
StatCard.displayName = "mantine-blocks/StatCard";
