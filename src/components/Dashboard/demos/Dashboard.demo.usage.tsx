import { BarChart } from "@mantine/charts";
import { SimpleGrid } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { type FieldDefinition, type FilterNode, matchFilters, previousPeriod } from "../../../core/filters";
import { percentChange } from "../../../core/format";
import { useUrlFilterState } from "../../../nuqs/useUrlFilterState";
import { type FilterState, useFilters } from "../../../shared/filterScope";
import { ChartCard } from "../../ChartCard/ChartCard";
import { DateFilter } from "../../DateFilter/DateFilter";
import { EnumFilter } from "../../EnumFilter/EnumFilter";
import { MoneyText } from "../../MoneyText/MoneyText";
import { NumberText } from "../../NumberText/NumberText";
import { StatCard } from "../../StatCard/StatCard";
import { Dashboard, useDashboardRefresh } from "../Dashboard";

const code = `
import { BarChart } from "@mantine/charts";
import { SimpleGrid } from "@mantine/core";
import {
  ChartCard,
  Dashboard,
  EnumFilter,
  type FilterState,
  MoneyText,
  NumberText,
  StatCard,
  useDashboardRefresh,
  useFilters,
} from "mantine-blocks";
import {
  type FieldDefinition,
  type FilterNode,
  matchFilters,
  percentChange,
  previousPeriod,
} from "mantine-blocks/core";
import { DateFilter } from "mantine-blocks/dates";
import { useUrlFilterState } from "mantine-blocks/nuqs";

const regions = [
  { value: "north", label: "North" },
  { value: "south", label: "South" },
];

const fields: FieldDefinition[] = [
  { name: "period", label: "Period", type: "date" },
  { name: "region", label: "Region", type: "enum", options: regions },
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
  orders.filter((order) => matchFilters(order, where)).reduce((sum, order) => sum + order.amount, 0);

function RevenueCard() {
  const { where, ignored } = useFilters({ map: { period: "paidAt", region: "region" } });
  const previous = previousPeriod(where);
  useDashboardRefresh(refetch);

  return (
    <StatCard
      label="Revenue"
      value={<MoneyText amount={revenueOf(where)} currency="EUR" />}
      delta={previous ? percentChange(revenueOf(where), revenueOf(previous)) : null}
      deltaLabel="vs previous period"
      ignored={ignored}
    />
  );
}

const refundsOf = (where: FilterNode | undefined) => refunds.filter((refund) => matchFilters(refund, where)).length;

function RefundsCard() {
  const { where, ignored } = useFilters({ map: { period: "refundedAt", region: "region" } });
  const previous = previousPeriod(where);
  useDashboardRefresh(refetch);

  return (
    <StatCard
      label="Refunds"
      value={<NumberText value={refundsOf(where)} />}
      delta={previous ? percentChange(refundsOf(where), refundsOf(previous)) : null}
      goodWhen="down"
      deltaLabel="vs previous period"
      ignored={ignored}
    />
  );
}

function SignupsCard() {
  const { where, ignored } = useFilters({ map: { period: "createdAt" } });
  useDashboardRefresh(refetch);

  const data = signups.filter((day) => matchFilters(day, where)).reverse();

  return (
    <ChartCard title="Signups" ignored={ignored} empty={data.length === 0}>
      <BarChart h={240} data={data} dataKey="createdAt" series={[{ name: "count", label: "Signups", color: "info" }]} />
    </ChartCard>
  );
}

function Demo() {
  const urlState = useUrlFilterState("overview", lastThirtyDays);

  return (
    <Dashboard fields={fields} {...urlState}>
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
	{ name: "period", label: "Period", type: "date" },
	{ name: "region", label: "Region", type: "enum", options: regions },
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
	orders.filter((order) => matchFilters(order, where)).reduce((sum, order) => sum + order.amount, 0);

function RevenueCard() {
	const { where, ignored } = useFilters({ map: { period: "paidAt", region: "region" } });
	const previous = previousPeriod(where);
	useDashboardRefresh(refetch);

	return (
		<StatCard
			label="Revenue"
			value={<MoneyText amount={revenueOf(where)} currency="EUR" />}
			delta={previous ? percentChange(revenueOf(where), revenueOf(previous)) : null}
			deltaLabel="vs previous period"
			ignored={ignored}
		/>
	);
}

const refundsOf = (where: FilterNode | undefined) => refunds.filter((refund) => matchFilters(refund, where)).length;

function RefundsCard() {
	const { where, ignored } = useFilters({ map: { period: "refundedAt", region: "region" } });
	const previous = previousPeriod(where);
	useDashboardRefresh(refetch);

	return (
		<StatCard
			label="Refunds"
			value={<NumberText value={refundsOf(where)} />}
			delta={previous ? percentChange(refundsOf(where), refundsOf(previous)) : null}
			goodWhen="down"
			deltaLabel="vs previous period"
			ignored={ignored}
		/>
	);
}

function SignupsCard() {
	const { where, ignored } = useFilters({ map: { period: "createdAt" } });
	useDashboardRefresh(refetch);

	const data = signups.filter((day) => matchFilters(day, where)).reverse();

	return (
		<ChartCard title="Signups" ignored={ignored} empty={data.length === 0}>
			<BarChart h={240} data={data} dataKey="createdAt" series={[{ name: "count", label: "Signups", color: "info" }]} />
		</ChartCard>
	);
}

function Demo() {
	const urlState = useUrlFilterState("overview", lastThirtyDays);

	return (
		<Dashboard fields={fields} {...urlState}>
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
