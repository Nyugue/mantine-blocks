import type { MantineDemo } from "@mantinex/demo";
import { conditionOf, type FieldDefinition, type FilterNode, matchFilters } from "../../../core/filters";
import type { FilterState } from "../../../shared/filterScope";
import { Dashboard, type DashboardMetric } from "../Dashboard";

const code = `
import { Dashboard, type DashboardMetric, type FilterState } from "mantine-blocks";
import { conditionOf, type FieldDefinition, type FilterNode, matchFilters } from "mantine-blocks/core";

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
  { paidAt: "2026-12-05", region: "north", amount: 420000 },
  { paidAt: "2026-12-01", region: "south", amount: 310000 },
  { paidAt: "2026-11-24", region: "north", amount: 150000 },
  { paidAt: "2026-11-14", region: "south", amount: 480000 },
  { paidAt: "2026-11-02", region: "north", amount: 260000 },
  { paidAt: "2026-10-21", region: "south", amount: 390000 },
  { paidAt: "2026-10-09", region: "north", amount: 220000 },
];

const signups = [
  { createdAt: "2026-12-06", count: 4 },
  { createdAt: "2026-11-27", count: 7 },
  { createdAt: "2026-11-21", count: 3 },
  { createdAt: "2026-11-12", count: 6 },
  { createdAt: "2026-10-26", count: 8 },
];

const paid = (where: FilterNode | undefined) => orders.filter((order) => matchFilters({ ...order, period: order.paidAt }, where));

const cards: DashboardMetric[] = [
  {
    name: "revenue",
    label: "Revenue",
    format: "money",
    currency: "EUR",
    compare: true,
    query: (where) => paid(where).reduce((sum, order) => sum + order.amount, 0),
  },
  { name: "orders", label: "Orders", compare: true, query: (where) => paid(where).length },
  {
    name: "signups",
    label: "Signups",
    type: "bar",
    dataKey: "createdAt",
    series: [{ name: "count" }],
    query: (where) => signups.filter((day) => matchFilters({ period: day.createdAt }, conditionOf(where, "period"))).reverse(),
  },
  {
    name: "revenue-by-region",
    label: "Revenue by region",
    type: "donut",
    format: "money",
    currency: "EUR",
    dataKey: "region",
    query: (where) =>
      regions.map(({ value, label }) => ({
        region: label,
        value: paid(where)
          .filter((order) => order.region === value)
          .reduce((sum, order) => sum + order.amount, 0),
      })),
  },
];

function Demo() {
  return <Dashboard fields={fields} metrics={cards} urlKey="metrics" defaultValue={lastThirtyDays} />;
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
	{ paidAt: "2026-12-05", region: "north", amount: 420000 },
	{ paidAt: "2026-12-01", region: "south", amount: 310000 },
	{ paidAt: "2026-11-24", region: "north", amount: 150000 },
	{ paidAt: "2026-11-14", region: "south", amount: 480000 },
	{ paidAt: "2026-11-02", region: "north", amount: 260000 },
	{ paidAt: "2026-10-21", region: "south", amount: 390000 },
	{ paidAt: "2026-10-09", region: "north", amount: 220000 },
];

const signups = [
	{ createdAt: "2026-12-06", count: 4 },
	{ createdAt: "2026-11-27", count: 7 },
	{ createdAt: "2026-11-21", count: 3 },
	{ createdAt: "2026-11-12", count: 6 },
	{ createdAt: "2026-10-26", count: 8 },
];

const paid = (where: FilterNode | undefined) =>
	orders.filter((order) => matchFilters({ ...order, period: order.paidAt }, where));

const cards: DashboardMetric[] = [
	{
		name: "revenue",
		label: "Revenue",
		format: "money",
		currency: "EUR",
		compare: true,
		query: (where) => paid(where).reduce((sum, order) => sum + order.amount, 0),
	},
	{ name: "orders", label: "Orders", compare: true, query: (where) => paid(where).length },
	{
		name: "signups",
		label: "Signups",
		type: "bar",
		dataKey: "createdAt",
		series: [{ name: "count" }],
		query: (where) =>
			signups.filter((day) => matchFilters({ period: day.createdAt }, conditionOf(where, "period"))).reverse(),
	},
	{
		name: "revenue-by-region",
		label: "Revenue by region",
		type: "donut",
		format: "money",
		currency: "EUR",
		dataKey: "region",
		query: (where) =>
			regions.map(({ value, label }) => ({
				region: label,
				value: paid(where)
					.filter((order) => order.region === value)
					.reduce((sum, order) => sum + order.amount, 0),
			})),
	},
];

function Demo() {
	return <Dashboard fields={fields} metrics={cards} urlKey="metrics" defaultValue={lastThirtyDays} />;
}

export const metrics: MantineDemo = { type: "code", component: Demo, code };
