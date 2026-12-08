import { SimpleGrid } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import {
	conditionOf,
	type FieldDefinition,
	type FilterNode,
	matchFilters,
	previousPeriod,
} from "../../../core/filters";
import { type FilterState, useFilters } from "../../../shared/filterScope";
import { DateFilter } from "../../DateFilter/DateFilter";
import { EnumFilter } from "../../EnumFilter/EnumFilter";
import { MetricCard } from "../../MetricCard/MetricCard";
import { Dashboard, useDashboardRefresh } from "../Dashboard";

const code = `
import { SimpleGrid } from "@mantine/core";
import { Dashboard, DateFilter, EnumFilter, type FilterState, MetricCard, useDashboardRefresh, useFilters } from "mantine-blocks";
import {
  conditionOf,
  type FieldDefinition,
  type FilterNode,
  matchFilters,
  previousPeriod,
} from "mantine-blocks/core";

const regions = [
  { value: "north", label: "North" },
  { value: "south", label: "South" },
];

const fields: FieldDefinition[] = [
  { name: "period", label: "Period", type: "date", filterable: true },
  { name: "region", label: "Region", type: "enum", options: regions, filterable: true },
];

const lastThirtyDays: FilterState = {
  search: "",
  where: { field: "period", operator: "within", value: { last: 30, unit: "day" } },
};

const orders = [
  { id: 1, paidAt: "2026-11-29", region: "north", amount: 129000 },
  { id: 2, paidAt: "2026-11-24", region: "south", amount: 84000 },
  { id: 3, paidAt: "2026-11-18", region: "north", amount: 45000 },
  { id: 4, paidAt: "2026-11-09", region: "south", amount: 230000 },
  { id: 5, paidAt: "2026-10-21", region: "north", amount: 99000 },
  { id: 6, paidAt: "2026-10-04", region: "south", amount: 150000 },
];

const refunds = [
  { refundedAt: "2026-11-28", region: "north" },
  { refundedAt: "2026-11-20", region: "south" },
  { refundedAt: "2026-11-15", region: "south" },
  { refundedAt: "2026-11-06", region: "north" },
  { refundedAt: "2026-10-29", region: "north" },
  { refundedAt: "2026-10-24", region: "south" },
  { refundedAt: "2026-10-17", region: "north" },
  { refundedAt: "2026-10-11", region: "south" },
  { refundedAt: "2026-10-06", region: "north" },
];

const signups = [
  { createdAt: "2026-11-30", count: 4 },
  { createdAt: "2026-11-27", count: 7 },
  { createdAt: "2026-11-21", count: 3 },
  { createdAt: "2026-11-12", count: 6 },
  { createdAt: "2026-11-03", count: 5 },
  { createdAt: "2026-10-26", count: 8 },
  { createdAt: "2026-10-08", count: 2 },
];

const refetch = () => new Promise((resolve) => setTimeout(resolve, 600));

const revenueOf = (where: FilterNode | undefined) =>
  orders.filter((order) => matchFilters({ ...order, period: order.paidAt }, where)).reduce((sum, order) => sum + order.amount, 0);

function RevenueCard() {
  const { where } = useFilters();
  const previous = previousPeriod(where);
  useDashboardRefresh(refetch);

  return (
    <MetricCard
      label="Revenue"
      data={revenueOf(where)}
      format="money"
      currency="EUR"
      previous={previous && revenueOf(previous)}
      deltaLabel="vs previous period"
    />
  );
}

const refundsOf = (where: FilterNode | undefined) => refunds.filter((refund) => matchFilters({ ...refund, period: refund.refundedAt }, where)).length;

function RefundsCard() {
  const { where } = useFilters();
  const previous = previousPeriod(where);
  useDashboardRefresh(refetch);

  return (
    <MetricCard
      label="Refunds"
      data={refundsOf(where)}
      previous={previous && refundsOf(previous)}
      goodWhen="down"
      deltaLabel="vs previous period"
    />
  );
}

function SignupsCard() {
  const period = conditionOf(useFilters().where, "period");
  useDashboardRefresh(refetch);

  const data = signups.filter((day) => matchFilters({ period: day.createdAt }, period)).reverse();

  return (
    <MetricCard label="Signups" description="Every region" type="bar" data={data} dataKey="createdAt" series={[{ name: "count" }]} />
  );
}

function Demo() {
  return (
    <Dashboard fields={fields} urlKey="overview" defaultValue={lastThirtyDays}>
      <Dashboard.Toolbar>
        <DateFilter field="period" label="Period" />
        <EnumFilter field="region" label="Region" options={regions} />
      </Dashboard.Toolbar>

      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        <RevenueCard />
        <RefundsCard />
      </SimpleGrid>

      <SignupsCard />
    </Dashboard>
  );
}
`;

const regions = [
	{ value: "north", label: "North" },
	{ value: "south", label: "South" },
];

const fields: FieldDefinition[] = [
	{ name: "period", label: "Period", type: "date", filterable: true },
	{ name: "region", label: "Region", type: "enum", options: regions, filterable: true },
];

const lastThirtyDays: FilterState = {
	search: "",
	where: { field: "period", operator: "within", value: { last: 30, unit: "day" } },
};

const orders = [
	{ id: 1, paidAt: "2026-11-29", region: "north", amount: 129000 },
	{ id: 2, paidAt: "2026-11-24", region: "south", amount: 84000 },
	{ id: 3, paidAt: "2026-11-18", region: "north", amount: 45000 },
	{ id: 4, paidAt: "2026-11-09", region: "south", amount: 230000 },
	{ id: 5, paidAt: "2026-10-21", region: "north", amount: 99000 },
	{ id: 6, paidAt: "2026-10-04", region: "south", amount: 150000 },
];

const refunds = [
	{ refundedAt: "2026-11-28", region: "north" },
	{ refundedAt: "2026-11-20", region: "south" },
	{ refundedAt: "2026-11-15", region: "south" },
	{ refundedAt: "2026-11-06", region: "north" },
	{ refundedAt: "2026-10-29", region: "north" },
	{ refundedAt: "2026-10-24", region: "south" },
	{ refundedAt: "2026-10-17", region: "north" },
	{ refundedAt: "2026-10-11", region: "south" },
	{ refundedAt: "2026-10-06", region: "north" },
];

const signups = [
	{ createdAt: "2026-11-30", count: 4 },
	{ createdAt: "2026-11-27", count: 7 },
	{ createdAt: "2026-11-21", count: 3 },
	{ createdAt: "2026-11-12", count: 6 },
	{ createdAt: "2026-11-03", count: 5 },
	{ createdAt: "2026-10-26", count: 8 },
	{ createdAt: "2026-10-08", count: 2 },
];

const refetch = () => new Promise((resolve) => setTimeout(resolve, 600));

const revenueOf = (where: FilterNode | undefined) =>
	orders
		.filter((order) => matchFilters({ ...order, period: order.paidAt }, where))
		.reduce((sum, order) => sum + order.amount, 0);

function RevenueCard() {
	const { where } = useFilters();
	const previous = previousPeriod(where);
	useDashboardRefresh(refetch);

	return (
		<MetricCard
			label="Revenue"
			data={revenueOf(where)}
			format="money"
			currency="EUR"
			previous={previous && revenueOf(previous)}
			deltaLabel="vs previous period"
		/>
	);
}

const refundsOf = (where: FilterNode | undefined) =>
	refunds.filter((refund) => matchFilters({ ...refund, period: refund.refundedAt }, where)).length;

function RefundsCard() {
	const { where } = useFilters();
	const previous = previousPeriod(where);
	useDashboardRefresh(refetch);

	return (
		<MetricCard
			label="Refunds"
			data={refundsOf(where)}
			previous={previous && refundsOf(previous)}
			goodWhen="down"
			deltaLabel="vs previous period"
		/>
	);
}

function SignupsCard() {
	const period = conditionOf(useFilters().where, "period");
	useDashboardRefresh(refetch);

	const data = signups.filter((day) => matchFilters({ period: day.createdAt }, period)).reverse();

	return (
		<MetricCard
			label="Signups"
			description="Every region"
			type="bar"
			data={data}
			dataKey="createdAt"
			series={[{ name: "count" }]}
		/>
	);
}

function Demo() {
	return (
		<Dashboard fields={fields} urlKey="overview" defaultValue={lastThirtyDays}>
			<Dashboard.Toolbar>
				<DateFilter field="period" label="Period" />
				<EnumFilter field="region" label="Region" options={regions} />
			</Dashboard.Toolbar>

			<SimpleGrid cols={{ base: 1, sm: 2 }}>
				<RevenueCard />
				<RefundsCard />
			</SimpleGrid>

			<SignupsCard />
		</Dashboard>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
