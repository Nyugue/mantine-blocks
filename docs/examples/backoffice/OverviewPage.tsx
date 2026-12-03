import { BarChart } from "@mantine/charts";
import { SimpleGrid, Stack } from "@mantine/core";
import { useList } from "@refinedev/core";
import dayjs from "dayjs";
import {
	ChartCard,
	Dashboard,
	EnumFilter,
	type FilterState,
	MoneyText,
	NumberText,
	PageHeader,
	StatCard,
	useDashboardRefresh,
	useFilters,
	useFormatSettings,
} from "mantine-blocks";
import {
	type FieldDefinition,
	type FilterCondition,
	type FilterNode,
	formatMoney,
	percentChange,
	previousPeriod,
	withCondition,
} from "mantine-blocks/core";
import { DateFilter } from "mantine-blocks/dates";
import { filtersHref, useUrlFilterState } from "mantine-blocks/nuqs";
import { toCrudFilters } from "mantine-blocks/refine";
import { planOptions } from "./customerFields";
import type { Customer, Invoice } from "./data";

export function meta() {
	return [{ title: "Overview | Back office example | Mantine blocks" }];
}

const fields: FieldDefinition[] = [
	{ name: "period", label: "Period", type: "date" },
	{ name: "plan", label: "Plan", type: "enum", options: planOptions },
];

const lastThirtyDays: FilterState = {
	search: "",
	where: { field: "period", operator: "within", value: { last: 30, unit: "day" } },
};

const byPlan = { plan: "plan" };
const bySignup = { period: "createdAt", plan: "plan" };
const byIssue = { period: "issuedAt", plan: "plan" };

const paying: FilterCondition = { field: "status", operator: "isAnyOf", value: ["active", "past_due"] };
const pastDue: FilterCondition = { field: "status", operator: "isAnyOf", value: ["past_due"] };
const paid: FilterCondition = { field: "status", operator: "is", value: "paid" };

const customersPath = "/examples/backoffice/customers";

const total = <Item,>(items: Item[], measure: (item: Item) => number) =>
	items.reduce((sum, item) => sum + measure(item), 0);

function useRecords<Item extends object>(resource: string, where: FilterNode | undefined, enabled = true) {
	const [{ timeZone }] = useFormatSettings();
	const { query, result } = useList<Item & { id: string }>({
		resource,
		pagination: { mode: "off" },
		filters: toCrudFilters(where, { timeZone }),
		queryOptions: { enabled },
	});

	useDashboardRefresh(query.refetch);

	return { records: result.data, loading: enabled && query.isPending, error: query.error, retry: query.refetch };
}

function timeSeries<Item>(
	items: Item[],
	dateOf: (item: Item) => string,
	measure: (item: Item) => number,
	locale?: string,
) {
	if (items.length === 0) return [];

	const times = items.map((item) => Date.parse(dateOf(item)));
	const first = Math.min(...times);
	const last = Math.max(...times);
	const unit = last - first > 180 * 86_400_000 ? "month" : last - first > 45 * 86_400_000 ? "week" : "day";
	const label = new Intl.DateTimeFormat(
		locale,
		unit === "month" ? { month: "short", year: "2-digit" } : { month: "short", day: "numeric" },
	);

	const totals = new Map<number, number>();

	for (let time = dayjs(first).startOf(unit); !time.isAfter(last); time = time.add(1, unit))
		totals.set(time.valueOf(), 0);

	items.forEach((item, index) => {
		const bucket = dayjs(times[index]).startOf(unit).valueOf();
		totals.set(bucket, (totals.get(bucket) ?? 0) + measure(item));
	});

	return [...totals].map(([time, value]) => ({ date: label.format(time), value }));
}

function MrrCard() {
	const { where, ignored } = useFilters({ map: byPlan });
	const customers = useRecords<Customer>("customers", withCondition(where, "status", paying));

	return (
		<StatCard
			label="MRR"
			value={<MoneyText amount={total(customers.records, (customer) => customer.mrr)} currency="EUR" wholeUnits />}
			loading={customers.loading}
			ignored={ignored}
			href={filtersHref(customersPath, "customers", { where: withCondition(where, "status", paying) })}
		/>
	);
}

function RevenueCard() {
	const { where, ignored } = useFilters({ map: byIssue });
	const previousWhere = previousPeriod(where);
	const current = useRecords<Invoice>("invoices", withCondition(where, "status", paid));
	const previous = useRecords<Invoice>(
		"invoices",
		previousWhere && withCondition(previousWhere, "status", paid),
		!!previousWhere,
	);
	const amountOf = (invoice: Invoice) => invoice.amount;

	return (
		<StatCard
			label="Revenue"
			value={<MoneyText amount={total(current.records, amountOf)} currency="EUR" wholeUnits />}
			delta={previousWhere ? percentChange(total(current.records, amountOf), total(previous.records, amountOf)) : null}
			deltaLabel="vs previous period"
			loading={current.loading || previous.loading}
			ignored={ignored}
		/>
	);
}

function NewCustomersCard() {
	const { where, ignored } = useFilters({ map: bySignup });
	const previousWhere = previousPeriod(where);
	const current = useRecords<Customer>("customers", where);
	const previous = useRecords<Customer>("customers", previousWhere, !!previousWhere);

	return (
		<StatCard
			label="New customers"
			value={<NumberText value={current.records.length} />}
			delta={previousWhere ? percentChange(current.records.length, previous.records.length) : null}
			deltaLabel="vs previous period"
			loading={current.loading || previous.loading}
			ignored={ignored}
			href={filtersHref(customersPath, "customers", { where })}
		/>
	);
}

function PastDueCard() {
	const { where, ignored } = useFilters({ map: byPlan });
	const customers = useRecords<Customer>("customers", withCondition(where, "status", pastDue));

	return (
		<StatCard
			label="Past due"
			value={<NumberText value={customers.records.length} />}
			loading={customers.loading}
			ignored={ignored}
			href={filtersHref(customersPath, "customers", { where: withCondition(where, "status", pastDue) })}
		/>
	);
}

function RevenueChart() {
	const [{ locale }] = useFormatSettings();
	const { where, ignored } = useFilters({ map: byIssue });
	const invoices = useRecords<Invoice>("invoices", withCondition(where, "status", paid));
	const data = timeSeries(
		invoices.records,
		(invoice) => invoice.issuedAt,
		(invoice) => invoice.amount,
		locale,
	);

	return (
		<ChartCard
			title="Revenue"
			description="Paid invoices"
			loading={invoices.loading}
			error={invoices.error}
			onRetry={() => void invoices.retry()}
			empty={data.length === 0}
			ignored={ignored}
		>
			<BarChart
				h={240}
				data={data}
				dataKey="date"
				series={[{ name: "value", label: "Revenue", color: "info" }]}
				valueFormatter={(value) => formatMoney(value, "EUR", locale, { compact: true })}
			/>
		</ChartCard>
	);
}

function NewCustomersChart() {
	const [{ locale }] = useFormatSettings();
	const { where, ignored } = useFilters({ map: bySignup });
	const customers = useRecords<Customer>("customers", where);
	const data = timeSeries(
		customers.records,
		(customer) => customer.createdAt,
		() => 1,
		locale,
	);

	return (
		<ChartCard
			title="New customers"
			description="By the day they signed up"
			loading={customers.loading}
			error={customers.error}
			onRetry={() => void customers.retry()}
			empty={data.length === 0}
			ignored={ignored}
			href={filtersHref(customersPath, "customers", { where })}
		>
			<BarChart
				h={240}
				data={data}
				dataKey="date"
				series={[{ name: "value", label: "New customers", color: "info" }]}
				yAxisProps={{ allowDecimals: false }}
			/>
		</ChartCard>
	);
}

export default function OverviewPage() {
	const urlState = useUrlFilterState("overview", lastThirtyDays);

	return (
		<Stack gap="lg">
			<PageHeader title="Overview" />

			<Dashboard fields={fields} {...urlState}>
				<Dashboard.Toolbar>
					<DateFilter field="period" label="Period" />
					<EnumFilter field="plan" label="Plan" options={planOptions} />
				</Dashboard.Toolbar>

				<SimpleGrid cols={{ base: 1, xs: 2, lg: 4 }}>
					<MrrCard />
					<RevenueCard />
					<NewCustomersCard />
					<PastDueCard />
				</SimpleGrid>

				<SimpleGrid cols={{ base: 1, md: 2 }}>
					<RevenueChart />
					<NewCustomersChart />
				</SimpleGrid>
			</Dashboard>
		</Stack>
	);
}
