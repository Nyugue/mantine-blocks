import { type Factory, factory, SimpleGrid, type SimpleGridProps, useProps } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { type FilterNode, previousPeriod } from "../../core/filters";
import { type ChartOptions, useChartTypes } from "../../shared/chartTypes";
import { FieldFilter } from "../../shared/fieldTypes";
import { useFilterScope, useFilters } from "../../shared/filterScope";
import { Dashboard, type DashboardProps, useDashboardRefresh } from "../Dashboard/Dashboard";
import { MetricCard, type MetricCardProps } from "../MetricCard/MetricCard";

export interface DashboardMetric
	extends ChartOptions,
		Pick<MetricCardProps, "type" | "description" | "icon" | "goodWhen" | "aggregate" | "sparkline"> {
	/** Names its query: metrics with the same name and filters share one request */
	name: string;
	/** What it shows for the dashboard's filters: a number, in the currency's minor unit for money, or what its chart takes, usually rows. May return a promise. */
	query: (where: FilterNode | undefined) => unknown;
	/** Runs a number's query again on the period just before, and shows the change */
	compare?: boolean;
	/** Where the card links to, such as a list page on the same filters from `filtersHref` */
	href?: (where: FilterNode | undefined) => string;
}

export interface MetricsDashboardProps extends Omit<DashboardProps, "children"> {
	/** A card each: the numbers in a row, then the charts */
	metrics: DashboardMetric[];
	/** The toolbar's filters @default a filter per filterable field */
	toolbar?: ReactNode;
	/** After a number's change @default "vs previous period" */
	deltaLabel?: string;
	/** Props of the grid of numbers, such as `cols` */
	statsProps?: SimpleGridProps;
	/** Props of the grid of charts, such as `cols` */
	chartsProps?: SimpleGridProps;
	/** Under the charts, such as a table inside its own `FilterScope` */
	children?: ReactNode;
}

export type MetricsDashboardFactory = Factory<{
	props: MetricsDashboardProps;
}>;

const defaultProps = {
	deltaLabel: "vs previous period",
} satisfies Partial<MetricsDashboardProps>;

const queryKey = (name: string, where: FilterNode | undefined) => ["mantine-blocks", "metrics", name, where ?? null];

function FieldFilters() {
	return useFilterScope()?.fields.map((field) => <FieldFilter key={field.name} field={field} variant="field" />);
}

// Cards that share a query refetch it once
const shared = { cancelRefetch: false };

interface MetricProps {
	metric: DashboardMetric;
	chart: boolean;
	deltaLabel: string;
}

function Metric({ metric, chart, deltaLabel }: MetricProps) {
	"use memo";

	const { name, query, href, compare, ...card } = metric;
	const { where } = useFilters();
	const previousWhere = compare && !chart ? previousPeriod(where) : undefined;

	const current = useQuery({ queryKey: queryKey(name, where), queryFn: async () => query(where) });
	const previous = useQuery({
		queryKey: queryKey(name, previousWhere),
		queryFn: async () => query(previousWhere),
		enabled: previousWhere !== undefined,
	});

	useDashboardRefresh(() => Promise.all([current.refetch(shared), previousWhere && previous.refetch(shared)]));

	return (
		<MetricCard
			{...card}
			data={current.data}
			previous={previousWhere ? previous.data : undefined}
			deltaLabel={previousWhere ? deltaLabel : undefined}
			loading={current.isPending || (previousWhere !== undefined && previous.isPending)}
			error={current.error}
			onRetry={() => void current.refetch()}
			href={href?.(where)}
		/>
	);
}

export const MetricsDashboard = factory<MetricsDashboardFactory>((_props) => {
	"use memo";

	const { metrics, toolbar, deltaLabel, statsProps, chartsProps, children, ...others } = useProps(
		"MetricsDashboard",
		defaultProps,
		_props,
	);

	const chartType = useChartTypes();
	const isChart = (metric: DashboardMetric) => Boolean(chartType(metric.type ?? "number")?.chart);
	const stats = metrics.filter((metric) => !isChart(metric));
	const charts = metrics.filter(isChart);

	return (
		<Dashboard {...others}>
			<Dashboard.Toolbar>{toolbar ?? <FieldFilters />}</Dashboard.Toolbar>

			{stats.length > 0 && (
				<SimpleGrid cols={{ base: 1, xs: 2, lg: Math.min(stats.length, 4) }} {...statsProps}>
					{stats.map((metric) => (
						<Metric key={metric.name} metric={metric} chart={false} deltaLabel={deltaLabel} />
					))}
				</SimpleGrid>
			)}

			{charts.length > 0 && (
				<SimpleGrid cols={{ base: 1, md: Math.min(charts.length, 2) }} {...chartsProps}>
					{charts.map((metric) => (
						<Metric key={metric.name} metric={metric} chart deltaLabel={deltaLabel} />
					))}
				</SimpleGrid>
			)}

			{children}
		</Dashboard>
	);
});

MetricsDashboard.displayName = "mantine-blocks/MetricsDashboard";
