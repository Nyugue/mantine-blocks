import {
	AreaChart,
	BarChart,
	BarsList,
	BubbleChart,
	BulletChart,
	CandlestickChart,
	ChartLegend,
	CompositeChart,
	DonutChart,
	FunnelChart,
	GaugeChart,
	Heatmap,
	LineChart,
	MatrixChart,
	PieChart,
	RadarChart,
	RadialBarChart,
	SankeyChart,
	ScatterChart,
	Sparkline,
	SunburstChart,
	Treemap,
} from "@mantine/charts";
import { getThemeColor, type MantineColor, useMantineTheme } from "@mantine/core";
import { useElementSize } from "@mantine/hooks";
import { type ComponentType, type ReactNode, useCallback } from "react";
import { MoneyText } from "../components/MoneyText/MoneyText";
import { NumberText } from "../components/NumberText/NumberText";
import { formatMoney, formatNumber } from "../core/format";
import { useBlocksSettings, useFormatSettings } from "../theme/BlocksProvider";

export interface ChartSeries {
	/** The key of each row that holds this series' value */
	name: string;
	/** In the legend and the tooltip @default the metric's label */
	label?: string;
	/** @default "info" */
	color?: MantineColor;
	/** How a composite chart draws it @default "bar" */
	type?: "bar" | "line" | "area";
}

/** What a metric tells its chart type, as a field tells its field type */
export interface ChartOptions {
	label: ReactNode;
	/** The key of each row that names its bar, point, slice or day, and the x of a scatter or bubble chart @default "name" */
	dataKey?: string;
	/** The keys that hold the values: one per line or bar, the y of a scatter chart, the y then the size of a bubble chart @default one series, read from each row's `value` */
	series?: ChartSeries[];
	/** How its values read: a number's own value, and a chart's axis and tooltip @default "number" */
	format?: "number" | "money";
	/** ISO 4217 code of money values. Replaces the provider's currency. */
	currency?: string;
	/** @default 240 */
	chartHeight?: number;
	/** Props of the type's own chart, such as a gauge's `max` or a bar chart's `type: "stacked"` */
	chartProps?: Record<string, unknown>;
	/** Names the slice of a donut or a pie that holds its smallest categories, when it has more than it has colours @default "Other" */
	otherLabel?: string;
}

export interface ChartValueProps {
	value: number;
	metric: ChartOptions;
	/** Shows the number in compact notation, as when it doesn't fit in full, such as "€1.2M" */
	compact?: boolean;
}

export interface ChartDataProps {
	/** What the metric's query gave: rows for most types, a number or the chart's own props for a gauge or a bullet, `{ nodes, links }` for a sankey */
	// biome-ignore lint/suspicious/noExplicitAny: the result of any query
	data: any;
	metric: ChartOptions;
}

export interface ChartTypeDefinition {
	/** Shows the number a metric gives */
	value?: ComponentType<ChartValueProps>;
	/** Draws what a metric gives, in a panel */
	chart?: ComponentType<ChartDataProps>;
}

export type ChartType =
	| "number"
	| "area"
	| "bar"
	| "barsList"
	| "bubble"
	| "bullet"
	| "candlestick"
	| "composite"
	| "donut"
	| "funnel"
	| "gauge"
	| "heatmap"
	| "line"
	| "matrix"
	| "pie"
	| "radar"
	| "radialBar"
	| "sankey"
	| "scatter"
	| "sparkline"
	| "sunburst"
	| "treemap"
	| (string & {});

const sliceColors: MantineColor[] = ["info", "success", "warning", "danger", "neutral"];

function useChart({ data, metric }: ChartDataProps) {
	const [{ locale, currency }] = useFormatSettings();
	const { label, dataKey = "name", format, chartHeight = 240, chartProps } = metric;
	const name = typeof label === "string" ? label : undefined;
	const series = (metric.series ?? [{ name: "value" }]).map((one) => ({ label: name, color: "info", ...one }));
	const measure = series[0]?.name ?? "value";
	// biome-ignore lint/suspicious/noExplicitAny: the rows of any query
	const rows: any[] = Array.isArray(data) ? data : [];
	const counts = rows.every((row) => series.every((one) => Number.isInteger(Number(row?.[one.name] ?? 0))));

	const valueFormatter = (value: number) =>
		format === "money"
			? formatMoney(value, metric.currency ?? currency, locale, { compact: true })
			: formatNumber(value, { locale, compact: true });

	return {
		rows,
		height: chartHeight,
		dataKey,
		series,
		measure,
		chartProps,
		valueFormatter,
		axes: {
			h: chartHeight,
			data: rows,
			dataKey,
			valueFormatter,
			yAxisProps: counts ? { allowDecimals: false } : undefined,
		},
		cells: ({ fold = false }: { fold?: boolean } = {}) => {
			const all: Cell[] = rows.map((row) => ({
				name: String(row[dataKey]),
				value: Number(row[measure]),
				color: row.color,
			}));
			const shown = fold && all.length > sliceColors.length ? folded(all, metric.otherLabel ?? "Other") : all;

			return shown.map((cell, index) => ({
				...cell,
				color: (cell.color ?? sliceColors[index % sliceColors.length]) as MantineColor,
			}));
		},
	};
}

interface Cell {
	name: string;
	value: number;
	color?: MantineColor;
}

/** The largest cells, one per colour but the last, then the others added up in one */
function folded(cells: Cell[], otherLabel: string): Cell[] {
	const largest = cells.toSorted((first, second) => second.value - first.value);
	const kept = largest.slice(0, sliceColors.length - 1);
	const rest = largest.slice(sliceColors.length - 1);

	return [...kept, { name: otherLabel, value: rest.reduce((sum, cell) => sum + cell.value, 0) }];
}

// biome-ignore lint/suspicious/noExplicitAny: the rows of any query
const rowValues = (rows: any[], measure: string) =>
	rows.map((row) => (typeof row === "number" ? row : Number(row?.[measure])));

/** The number a metric shows: its data, or the last or the sum of its rows */
export function metricNumber(
	data: unknown,
	{ series, aggregate }: Pick<ChartOptions, "series"> & { aggregate?: "last" | "sum" },
) {
	if (typeof data === "number") {
		return data;
	}

	if (!Array.isArray(data)) {
		return undefined;
	}

	const values = rowValues(data, series?.[0]?.name ?? "value");

	return aggregate === "sum" ? values.reduce((sum, value) => sum + value, 0) : values.at(-1);
}

const legendSize = 80;

function Fitted({ max, legend, children }: { max: number; legend?: boolean; children: (size: number) => ReactNode }) {
	const { ref, width } = useElementSize();
	const size = width > 0 ? Math.min(max, width) : max;

	return (
		<div ref={ref} style={{ display: "grid", justifyItems: "center" }}>
			{children(legend ? size - legendSize : size)}
		</div>
	);
}

const ignoreHighlight = () => undefined;

/** A donut's or a pie's legend, under it rather than inside its chart, which overlaps the slices once the legend wraps */
function SliceLegend({ cells }: { cells: Cell[] }) {
	const theme = useMantineTheme();
	const payload = cells.map((cell) => ({ dataKey: cell.name, color: getThemeColor(cell.color, theme) }));

	return <ChartLegend payload={payload} onHighlight={ignoreHighlight} legendPosition="bottom" centered />;
}

function NumberValue({ value, metric, compact }: ChartValueProps) {
	return metric.format === "money" ? (
		<MoneyText value={value} currency={metric.currency} wholeUnits={!compact} compact={compact} />
	) : (
		<NumberText value={value} compact={compact} />
	);
}

function AreaType(props: ChartDataProps) {
	const { axes, series, chartProps } = useChart(props);

	return <AreaChart {...axes} series={series} curveType="linear" {...chartProps} />;
}

function BarType(props: ChartDataProps) {
	const { axes, series, chartProps } = useChart(props);

	return <BarChart {...axes} series={series} {...chartProps} />;
}

function LineType(props: ChartDataProps) {
	const { axes, series, chartProps } = useChart(props);

	return <LineChart {...axes} series={series} curveType="linear" {...chartProps} />;
}

function CompositeType(props: ChartDataProps) {
	const { axes, series, chartProps } = useChart(props);

	return (
		<CompositeChart
			{...axes}
			series={series.map((one) => ({ type: "bar" as const, ...one }))}
			curveType="linear"
			{...chartProps}
		/>
	);
}

function RadarType(props: ChartDataProps) {
	const { rows, height, dataKey, series, chartProps } = useChart(props);

	return <RadarChart h={height} data={rows} dataKey={dataKey} series={series} {...chartProps} />;
}

function ScatterType(props: ChartDataProps) {
	const { rows, height, dataKey, series, measure, chartProps } = useChart(props);
	const [first] = series;

	return (
		<ScatterChart
			h={height}
			data={[{ name: first?.label ?? measure, color: first?.color ?? "info", data: rows }]}
			dataKey={{ x: dataKey, y: measure }}
			{...chartProps}
		/>
	);
}

function BubbleType(props: ChartDataProps) {
	const { rows, height, dataKey, series, measure, chartProps } = useChart(props);

	return (
		<BubbleChart
			h={height}
			data={rows}
			dataKey={{ x: dataKey, y: measure, z: series[1]?.name ?? measure }}
			range={[16, 225]}
			color={series[0]?.color}
			{...chartProps}
		/>
	);
}

function CandlestickType(props: ChartDataProps) {
	const { rows, height, dataKey, valueFormatter, chartProps } = useChart(props);

	return <CandlestickChart h={height} data={rows} dataKey={dataKey} valueFormatter={valueFormatter} {...chartProps} />;
}

function DonutType(props: ChartDataProps) {
	const { height, cells, valueFormatter, chartProps } = useChart(props);
	const slices = cells({ fold: true });
	const withLegend = chartProps?.withLegend !== false;

	return (
		<Fitted max={height} legend={withLegend}>
			{(size) => (
				<>
					<DonutChart
						size={size}
						mx="auto"
						withTooltip
						tooltipDataSource="segment"
						valueFormatter={valueFormatter}
						data={slices}
						{...chartProps}
						withLegend={false}
					/>
					{withLegend && <SliceLegend cells={slices} />}
				</>
			)}
		</Fitted>
	);
}

function PieType(props: ChartDataProps) {
	const { height, cells, valueFormatter, chartProps } = useChart(props);
	const slices = cells({ fold: true });
	const withLegend = chartProps?.withLegend !== false;

	return (
		<Fitted max={height} legend={withLegend}>
			{(size) => (
				<>
					<PieChart
						size={size}
						mx="auto"
						withTooltip
						tooltipDataSource="segment"
						valueFormatter={valueFormatter}
						data={slices}
						{...chartProps}
						withLegend={false}
					/>
					{withLegend && <SliceLegend cells={slices} />}
				</>
			)}
		</Fitted>
	);
}

function FunnelType(props: ChartDataProps) {
	const { height, cells, valueFormatter, chartProps } = useChart(props);

	return (
		<Fitted max={height - 40}>
			{(size) => (
				<FunnelChart
					size={size}
					mx="auto"
					withTooltip
					tooltipDataSource="segment"
					valueFormatter={valueFormatter}
					data={cells()}
					{...chartProps}
				/>
			)}
		</Fitted>
	);
}

function RadialBarType(props: ChartDataProps) {
	const { height, cells, valueFormatter, chartProps } = useChart(props);

	return (
		<RadialBarChart
			h={height}
			data={cells()}
			dataKey="value"
			withLabels
			valueFormatter={valueFormatter}
			{...chartProps}
		/>
	);
}

function BarsListType(props: ChartDataProps) {
	const { cells, valueFormatter, chartProps } = useChart(props);

	return <BarsList data={cells()} valueFormatter={valueFormatter} {...chartProps} />;
}

function TreemapType(props: ChartDataProps) {
	const { rows, height, measure, valueFormatter, chartProps } = useChart(props);

	return <Treemap height={height} data={rows} dataKey={measure} valueFormatter={valueFormatter} {...chartProps} />;
}

function SunburstType(props: ChartDataProps) {
	const { rows, height, measure, valueFormatter, chartProps } = useChart(props);

	return (
		<Fitted max={height - 40}>
			{(size) => (
				<SunburstChart
					size={size}
					mx="auto"
					data={rows}
					dataKey={measure}
					valueFormatter={valueFormatter}
					{...chartProps}
				/>
			)}
		</Fitted>
	);
}

function SankeyType(props: ChartDataProps) {
	const { height, valueFormatter, chartProps } = useChart(props);

	return <SankeyChart height={height} data={props.data} valueFormatter={valueFormatter} {...chartProps} />;
}

function SparklineType(props: ChartDataProps) {
	const { rows, height, series, measure, chartProps } = useChart(props);

	return <Sparkline h={height} data={rowValues(rows, measure)} color={series[0]?.color} {...chartProps} />;
}

function HeatmapType(props: ChartDataProps) {
	const { rows, dataKey, measure, chartProps } = useChart(props);

	return (
		<Heatmap
			data={Object.fromEntries(rows.map((row) => [String(row[dataKey]), Number(row[measure])]))}
			withTooltip
			withMonthLabels
			{...chartProps}
		/>
	);
}

function MatrixType(props: ChartDataProps) {
	const { rows, chartProps } = useChart(props);

	return <MatrixChart data={rows} {...chartProps} />;
}

const single = (data: unknown) => (typeof data === "number" ? { value: data } : (data as { value: number }));

function GaugeType(props: ChartDataProps) {
	const { height, chartProps } = useChart(props);

	return (
		<Fitted max={height - 40}>
			{(size) => <GaugeChart size={size} mx="auto" {...single(props.data)} {...chartProps} />}
		</Fitted>
	);
}

function BulletType(props: ChartDataProps) {
	const { valueFormatter, chartProps } = useChart(props);

	return (
		<BulletChart ranges={[]} valueFormatter={valueFormatter} withTooltip {...single(props.data)} {...chartProps} />
	);
}

export const builtInChartTypes: Record<string, ChartTypeDefinition> = {
	number: { value: NumberValue },
	area: { chart: AreaType },
	bar: { chart: BarType },
	barsList: { chart: BarsListType },
	bubble: { chart: BubbleType },
	bullet: { chart: BulletType },
	candlestick: { chart: CandlestickType },
	composite: { chart: CompositeType },
	donut: { chart: DonutType },
	funnel: { chart: FunnelType },
	gauge: { chart: GaugeType },
	heatmap: { chart: HeatmapType },
	line: { chart: LineType },
	matrix: { chart: MatrixType },
	pie: { chart: PieType },
	radar: { chart: RadarType },
	radialBar: { chart: RadialBarType },
	sankey: { chart: SankeyType },
	scatter: { chart: ScatterType },
	sparkline: { chart: SparklineType },
	sunburst: { chart: SunburstType },
	treemap: { chart: TreemapType },
};

export function useChartTypes() {
	const { chartTypes } = useBlocksSettings();

	return useCallback(
		(type: string): ChartTypeDefinition | undefined => chartTypes[type] ?? builtInChartTypes[type],
		[chartTypes],
	);
}
