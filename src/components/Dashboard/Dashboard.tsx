import {
	ActionIcon,
	Button,
	type Factory,
	factory,
	Group,
	SimpleGrid,
	type SimpleGridProps,
	Stack,
	Text,
	Tooltip,
	useProps,
} from "@mantine/core";
import { useHotkeys } from "@mantine/hooks";
import { IconRefresh } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { createContext, type ReactNode, use, useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { type FilterNode, previousPeriod } from "../../core/filters";
import { useAsyncAction } from "../../shared/asyncAction";
import { type ChartOptions, useChartTypes } from "../../shared/chartTypes";
import { FieldFilter } from "../../shared/fieldTypes";
import { emptyState, type FilterState, sameState, useFilterScope, useFilters } from "../../shared/filterScope";
import { FilterScope, type FilterScopeProps } from "../FilterScope/FilterScope";
import { MetricCard, type MetricCardProps } from "../MetricCard/MetricCard";
import { RelativeTime } from "../RelativeTime/RelativeTime";
import classes from "./Dashboard.module.css";
import { paginate } from "./report";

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

export interface DashboardProps extends FilterScopeProps {
	/** A `MetricCard` each, under a toolbar the dashboard adds: the numbers in a row, then the charts, then the children */
	metrics?: DashboardMetric[];
	/** The filters of the toolbar that comes with `metrics` @default a filter per filterable field */
	toolbar?: ReactNode;
	/** After a number's change @default "vs previous period" */
	deltaLabel?: string;
	/** Props of the grid of numbers, such as `cols` */
	statsProps?: SimpleGridProps;
	/** Props of the grid of charts, such as `cols` */
	chartsProps?: SimpleGridProps;
	/** Where the filters start, and what Reset goes back to */
	defaultValue?: FilterState;
	/** Refreshes every block that calls `useDashboardRefresh` this often, in milliseconds */
	refreshInterval?: number;
	/** Tooltip and accessible name of the refresh button @default "Refresh" */
	refreshLabel?: string;
	/** @default "Reset" */
	resetLabel?: string;
	/** Before the time the blocks last refreshed @default "Updated" */
	updatedLabel?: string;
	/** Shown when a refresh throws something other than an Error @default "Couldn't refresh. Try again." */
	errorMessage?: ReactNode;
}

export type DashboardFactory = Factory<{
	props: DashboardProps;
	staticComponents: { Toolbar: typeof DashboardToolbar };
}>;

export interface DashboardToolbarProps {
	/** Filters, such as `DateFilter` and `EnumFilter` */
	children?: ReactNode;
}

export type DashboardToolbarFactory = Factory<{
	props: DashboardToolbarProps;
}>;

interface DashboardContextValue {
	register: (refetch: () => unknown) => () => void;
	refresh: () => void;
	pending: boolean;
	failure: ReactNode;
	updatedAt: number | null;
	resetValue: FilterState;
	labels: Required<Pick<DashboardProps, "refreshLabel" | "resetLabel" | "updatedLabel">>;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

const defaultProps = {
	deltaLabel: "vs previous period",
	refreshLabel: "Refresh",
	resetLabel: "Reset",
	updatedLabel: "Updated",
	errorMessage: "Couldn't refresh. Try again.",
} satisfies Partial<DashboardProps>;

const queryKey = (name: string, where: FilterNode | undefined) => ["mantine-blocks", "metrics", name, where ?? null];

// Cards that share a query refetch it once
const shared = { cancelRefetch: false };

function FieldFilters() {
	return useFilterScope()?.fields.map((field) => <FieldFilter key={field.name} field={field} variant="field" />);
}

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

export const Dashboard = factory<DashboardFactory>((_props) => {
	"use memo";

	const {
		fields,
		resource,
		urlKey,
		value,
		defaultValue,
		onChange,
		refreshInterval,
		refreshLabel,
		resetLabel,
		updatedLabel,
		errorMessage,
		metrics,
		toolbar,
		deltaLabel,
		statsProps,
		chartsProps,
		children,
	} = useProps("Dashboard", defaultProps, _props);

	const chartType = useChartTypes();
	const isChart = (metric: DashboardMetric) => Boolean(chartType(metric.type ?? "number")?.chart);
	const stats = metrics?.filter((metric) => !isChart(metric)) ?? [];
	const charts = metrics?.filter(isChart) ?? [];

	const blocks = useRef(new Set<() => unknown>());
	const [updatedAt, setUpdatedAt] = useState<number | null>(null);
	const { pending, failure, run } = useAsyncAction(errorMessage);

	const register = useCallback((refetch: () => unknown) => {
		blocks.current.add(refetch);

		return () => {
			blocks.current.delete(refetch);
		};
	}, []);

	const refresh = () =>
		run(async () => {
			const results = await Promise.allSettled([...blocks.current].map(async (refetch) => refetch()));
			const failed = results.find((result): result is PromiseRejectedResult => result.status === "rejected");

			if (failed) throw failed.reason;

			setUpdatedAt(Date.now());
		});

	const tick = useEffectEvent(() => {
		if (!pending && document.visibilityState === "visible") refresh();
	});

	useEffect(() => setUpdatedAt(Date.now()), []);

	const root = useRef<HTMLDivElement>(null);
	const [medium, setMedium] = useState<"screen" | "preparing" | "paper">("screen");
	const printing = medium !== "screen";
	const layOut = useEffectEvent(() => {
		const host = document.createElement("div");
		const scheme = document.documentElement.getAttribute("data-mantine-color-scheme");

		host.className = classes.pages ?? "";
		host.setAttribute("aria-hidden", "true");
		document.body.append(host);
		document.documentElement.setAttribute("data-mantine-color-scheme", "light");
		if (root.current) paginate(root.current, host);

		return () => {
			host.remove();
			if (scheme) document.documentElement.setAttribute("data-mantine-color-scheme", scheme);
		};
	});

	// The browser's menu goes through the same pages as the shortcut, without the wait
	useEffect(() => {
		let tidy: (() => void) | undefined;

		const before = () => {
			flushSync(() => setMedium("paper"));
			tidy ??= layOut();
		};

		const after = () => {
			tidy?.();
			tidy = undefined;
			setMedium("screen");
		};

		window.addEventListener("beforeprint", before);
		window.addEventListener("afterprint", after);

		return () => {
			window.removeEventListener("beforeprint", before);
			window.removeEventListener("afterprint", after);
			tidy?.();
		};
	}, []);

	useHotkeys([["mod+P", () => setMedium("preparing")]]);

	// The shortcut gives the charts time to draw themselves at the page's width
	useEffect(() => {
		if (medium !== "preparing") return;

		const timer = window.setTimeout(() => window.print(), 400);

		return () => window.clearTimeout(timer);
	}, [medium]);

	useEffect(() => {
		if (!refreshInterval) return;

		const interval = window.setInterval(tick, refreshInterval);

		return () => window.clearInterval(interval);
	}, [refreshInterval]);

	return (
		<FilterScope
			fields={fields}
			resource={resource}
			urlKey={urlKey}
			value={value}
			defaultValue={defaultValue}
			onChange={onChange}
		>
			<DashboardContext
				value={{
					register,
					refresh,
					pending,
					failure,
					updatedAt,
					resetValue: defaultValue ?? emptyState,
					labels: { refreshLabel, resetLabel, updatedLabel },
				}}
			>
				<style>{"@page { size: 210mm 297mm; margin: 0; }"}</style>

				<Stack ref={root} className={classes.root} mod={{ printing }}>
					{metrics && <DashboardToolbar>{toolbar ?? <FieldFilters />}</DashboardToolbar>}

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
				</Stack>
			</DashboardContext>
		</FilterScope>
	);
});

const DashboardToolbar = factory<DashboardToolbarFactory>((_props) => {
	"use memo";

	const { children } = useProps("DashboardToolbar", null, _props);
	const dashboard = use(DashboardContext);
	const scope = useFilterScope();

	if (!dashboard || !scope) throw new Error("Dashboard.Toolbar must be inside a Dashboard");

	const { refresh, pending, failure, updatedAt, resetValue, labels } = dashboard;

	return (
		<Group align="flex-end" data-report-hidden>
			<Group align="flex-end">
				{children}

				{!sameState(scope.state, resetValue) && (
					<Button variant="subtle" onClick={() => scope.setState(resetValue)}>
						{labels.resetLabel}
					</Button>
				)}
			</Group>

			<Group gap="xs" ml="auto" justify="flex-end">
				{failure ? (
					<Text size="sm" c="danger" role="alert">
						{failure}
					</Text>
				) : (
					updatedAt !== null && (
						<Text size="sm" c="dimmed">
							{labels.updatedLabel} <RelativeTime value={updatedAt} />
						</Text>
					)
				)}

				<Tooltip label={labels.refreshLabel} withArrow>
					<ActionIcon
						variant="subtle"
						color="neutral"
						aria-label={labels.refreshLabel}
						loading={pending}
						onClick={refresh}
					>
						<IconRefresh size="1em" aria-hidden />
					</ActionIcon>
				</Tooltip>
			</Group>
		</Group>
	);
});

export function useDashboardRefresh(refetch: () => unknown) {
	const register = use(DashboardContext)?.register;

	useEffect(() => register?.(() => refetch()), [register, refetch]);
}

DashboardToolbar.displayName = "mantine-blocks/DashboardToolbar";

Dashboard.displayName = "mantine-blocks/Dashboard";
Dashboard.Toolbar = DashboardToolbar;
