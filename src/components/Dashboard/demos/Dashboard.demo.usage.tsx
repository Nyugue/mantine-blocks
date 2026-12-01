import { SimpleGrid } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { type FieldDefinition, matchFilters } from "../../../core/filters";
import { useUrlFilterState } from "../../../nuqs/useUrlFilterState";
import { type FilterState, useFilters } from "../../../shared/filterScope";
import { DateFilter } from "../../DateFilter/DateFilter";
import { EnumFilter } from "../../EnumFilter/EnumFilter";
import { MoneyText } from "../../MoneyText/MoneyText";
import { NumberText } from "../../NumberText/NumberText";
import { Panel } from "../../Panel/Panel";
import { Dashboard, useDashboardRefresh } from "../Dashboard";

const code = `
import { SimpleGrid } from "@mantine/core";
import {
  Dashboard,
  EnumFilter,
  type FilterState,
  MoneyText,
  NumberText,
  Panel,
  useDashboardRefresh,
  useFilters,
} from "mantine-blocks";
import { type FieldDefinition, matchFilters } from "mantine-blocks/core";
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

const signups = [
  { id: 1, createdAt: "2026-11-30" },
  { id: 2, createdAt: "2026-11-27" },
  { id: 3, createdAt: "2026-11-21" },
  { id: 4, createdAt: "2026-11-12" },
  { id: 5, createdAt: "2026-11-03" },
  { id: 6, createdAt: "2026-10-26" },
  { id: 7, createdAt: "2026-10-08" },
];

const refetch = () => new Promise((resolve) => setTimeout(resolve, 600));

function RevenueCard() {
  const { where } = useFilters({ map: { period: "paidAt", region: "region" } });
  useDashboardRefresh(refetch);

  const revenue = orders.filter((order) => matchFilters(order, where)).reduce((sum, order) => sum + order.amount, 0);

  return (
    <Panel title="Revenue">
      <MoneyText amount={revenue} currency="EUR" fz="xl" />
    </Panel>
  );
}

function SignupsCard() {
  const { where, ignored } = useFilters({ map: { period: "createdAt" } });
  useDashboardRefresh(refetch);

  return (
    <Panel title="Signups" description={ignored.includes("region") ? "Not filtered by region" : undefined}>
      <NumberText value={signups.filter((signup) => matchFilters(signup, where)).length} fz="xl" />
    </Panel>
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
        <SignupsCard />
      </SimpleGrid>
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

const signups = [
	{ id: 1, createdAt: "2026-11-30" },
	{ id: 2, createdAt: "2026-11-27" },
	{ id: 3, createdAt: "2026-11-21" },
	{ id: 4, createdAt: "2026-11-12" },
	{ id: 5, createdAt: "2026-11-03" },
	{ id: 6, createdAt: "2026-10-26" },
	{ id: 7, createdAt: "2026-10-08" },
];

const refetch = () => new Promise((resolve) => setTimeout(resolve, 600));

function RevenueCard() {
	const { where } = useFilters({ map: { period: "paidAt", region: "region" } });
	useDashboardRefresh(refetch);

	const revenue = orders.filter((order) => matchFilters(order, where)).reduce((sum, order) => sum + order.amount, 0);

	return (
		<Panel title="Revenue">
			<MoneyText amount={revenue} currency="EUR" fz="xl" />
		</Panel>
	);
}

function SignupsCard() {
	const { where, ignored } = useFilters({ map: { period: "createdAt" } });
	useDashboardRefresh(refetch);

	return (
		<Panel title="Signups" description={ignored.includes("region") ? "Not filtered by region" : undefined}>
			<NumberText value={signups.filter((signup) => matchFilters(signup, where)).length} fz="xl" />
		</Panel>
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
				<SignupsCard />
			</SimpleGrid>
		</Dashboard>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
