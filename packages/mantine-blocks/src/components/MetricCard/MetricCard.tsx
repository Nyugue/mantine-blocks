import {
	Anchor,
	type BoxProps,
	Button,
	Card,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Skeleton,
	Stack,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import type { ReactNode } from "react";
import { percentChange } from "../../core/format";
import { type ChartOptions, type ChartType, metricNumber, useChartTypes } from "../../shared/chartTypes";
import { useBlocksSettings } from "../../theme/BlocksProvider";
import { AsyncState, type AsyncStateProps } from "../AsyncState/AsyncState";
import { NumberText } from "../NumberText/NumberText";
import { Panel } from "../Panel/Panel";
import { PercentDelta } from "../PercentDelta/PercentDelta";
import classes from "./MetricCard.module.css";

export type MetricCardStylesNames = "root" | "label" | "icon" | "value" | "sparkline" | "delta";

export interface MetricCardProps
	extends ChartOptions,
		BoxProps,
		StylesApiProps<MetricCardFactory>,
		ElementProps<"div">,
		Pick<AsyncStateProps, "emptyTitle" | "emptyDescription" | "errorTitle"> {
	/** How it shows, from the chart types: `"number"` is one number with its change, and every chart of `@mantine/charts` a panel around it, named in camel case without "Chart", such as `"bar"`, `"donut"` or `"heatmap"` @default "number" */
	type?: ChartType;
	/** A number, in the currency's minor unit for money, or what the chart takes, usually rows. A number given rows shows their `aggregate`. */
	data?: unknown;
	/** A value or a chart of your own, in place of the one `data` gives */
	children?: ReactNode;
	/** Under a chart's label */
	description?: ReactNode;
	/** Beside the label, such as the icon of what it measures */
	icon?: ReactNode;
	/** The number its rows give: the last one or their sum @default "last" */
	aggregate?: "last" | "sum";
	/** Draws a number's rows under it */
	withSparkline?: boolean;
	/** The number, or the rows, of the period before, which gives the change, or null while they load */
	previous?: unknown;
	/** The change as a fraction, in place of the one `previous` gives */
	delta?: number | null;
	/** Which direction is good news, in the success tone @default "up" */
	goodWhen?: "up" | "down";
	/** After the delta, such as "vs last week" */
	deltaLabel?: string;
	/** Shows skeletons in place of the number and its change, or of the chart */
	loading?: boolean;
	/** Shows its message in place of the number or the chart */
	error?: { message: string } | null;
	/** Adds a retry button to the error */
	onRetry?: () => void;
	/** @default "Retry" */
	retryLabel?: string;
	/** Shows the empty state in place of a chart, as it does by itself when `data` has no rows */
	empty?: boolean;
	/** Makes a number's card a link and adds one next to a chart's label, such as one from `filtersHref` that opens the list page on the same filters */
	href?: string;
	/** The chart's link @default "View all" */
	linkLabel?: string;
	/** @default true */
	withBorder?: boolean;
}

export type MetricCardFactory = Factory<{
	props: MetricCardProps;
	ref: HTMLDivElement;
	stylesNames: MetricCardStylesNames;
}>;

const defaultProps = {
	type: "number",
	aggregate: "last",
	goodWhen: "up",
	loading: false,
	chartHeight: 240,
	retryLabel: "Retry",
	linkLabel: "View all",
	withBorder: true,
} satisfies Partial<MetricCardProps>;

const sparklineHeight = 40;

export const MetricCard = factory<MetricCardFactory>((_props) => {
	"use memo";

	const props = useProps("MetricCard", defaultProps, _props);
	const {
		type,
		label,
		data,
		children,
		description,
		icon,
		dataKey,
		series,
		format,
		currency,
		chartHeight,
		chartProps,
		aggregate,
		withSparkline,
		previous,
		delta: givenDelta,
		goodWhen,
		deltaLabel,
		loading,
		error,
		onRetry,
		retryLabel,
		empty,
		emptyTitle,
		emptyDescription,
		errorTitle,
		href,
		linkLabel,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<MetricCardFactory>({
		name: "MetricCard",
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
	const chartType = useChartTypes();
	const definition = chartType(type);
	const Chart = definition?.chart;

	if (Chart) {
		return (
			<Panel
				title={<span {...getStyles("label")}>{label}</span>}
				description={description}
				actions={
					(icon || href) && (
						<Group gap="xs" wrap="nowrap">
							{href && (
								<Anchor size="sm" data-report-hidden renderRoot={(root) => <Link {...root} href={href} />}>
									{linkLabel}
								</Anchor>
							)}
							{icon && <div {...getStyles("icon")}>{icon}</div>}
						</Group>
					)
				}
				{...getStyles("root")}
				mod={{ chart: true }}
				{...(others as object)}
			>
				<Stack mih={chartHeight} justify="center">
					<AsyncState
						loading={loading}
						skeleton={<Skeleton h={chartHeight} aria-busy />}
						error={error}
						onRetry={onRetry}
						emptyTitle={emptyTitle}
						emptyDescription={emptyDescription}
						errorTitle={errorTitle}
						retryLabel={retryLabel}
						empty={empty ?? (Array.isArray(data) && data.length === 0)}
					>
						{children ?? (data !== undefined && <Chart data={data} metric={props} />)}
					</AsyncState>
				</Stack>
			</Panel>
		);
	}

	const Value = definition?.value;
	const Sparkline = chartType("sparkline")?.chart;
	const number = metricNumber(data, props);
	const delta = givenDelta ?? percentChange(number, metricNumber(previous, props));
	const withDelta = !error && (delta !== null || (loading && (previous !== undefined || deltaLabel !== undefined)));
	const sparklineShown = withSparkline && !error && (loading || (Array.isArray(data) && data.length > 1));

	const value = (
		<Skeleton visible={loading} w={loading ? "60%" : undefined}>
			<div {...getStyles("value")}>
				{children ??
					(Value && number !== undefined ? <Value value={number} metric={props} /> : <NumberText value={number} />)}
			</div>
		</Skeleton>
	);

	const change = withDelta && (
		<Skeleton visible={loading} w={loading ? "40%" : undefined}>
			<Text size="sm" truncate={loading} {...getStyles("delta")}>
				<PercentDelta value={delta} goodWhen={goodWhen} />
				{deltaLabel && (
					<>
						{" "}
						<Text span inherit c="dimmed" className={classes.deltaLabel}>
							{deltaLabel}
						</Text>
					</>
				)}
			</Text>
		</Skeleton>
	);

	const body = () => {
		if (error) {
			return (
				<Group gap="xs" justify="space-between" wrap="nowrap" role="alert">
					<Text size="sm" c="danger">
						{error.message}
					</Text>
					{onRetry && (
						<Button
							size="compact-xs"
							variant="default"
							flex="none"
							onClick={(event) => {
								event.preventDefault();
								onRetry();
							}}
						>
							{retryLabel}
						</Button>
					)}
				</Group>
			);
		}

		if (sparklineShown) {
			return (
				<>
					<Group justify="space-between" wrap="nowrap">
						{value}
						{change}
					</Group>
					<Skeleton visible={loading} h={sparklineHeight} {...getStyles("sparkline")}>
						{Sparkline && Array.isArray(data) && (
							<Sparkline data={data} metric={{ ...props, chartHeight: sparklineHeight }} />
						)}
					</Skeleton>
				</>
			);
		}

		return (
			<>
				{value}
				{change}
			</>
		);
	};

	return (
		<Card
			{...getStyles("root")}
			renderRoot={href === undefined ? undefined : (root) => <Link {...root} href={href} />}
			mod={{ link: href !== undefined, sparkline: sparklineShown }}
			aria-busy={loading || undefined}
			{...others}
		>
			<Group justify="space-between" gap="xs" wrap="nowrap">
				<Text size="sm" c="dimmed" {...getStyles("label")}>
					{label}
				</Text>
				{icon && <div {...getStyles("icon")}>{icon}</div>}
			</Group>

			{body()}
		</Card>
	);
});

MetricCard.classes = classes;
MetricCard.displayName = "mantine-blocks/MetricCard";
