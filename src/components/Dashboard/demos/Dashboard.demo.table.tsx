import { Table } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { type FieldDefinition, matchFilters } from "../../../core/filters";
import { useUrlFilterState } from "../../../nuqs/useUrlFilterState";
import { type FilterState, useFilters } from "../../../shared/filterScope";
import { DateFilter } from "../../DateFilter/DateFilter";
import { DateText } from "../../DateText/DateText";
import { EnumFilter } from "../../EnumFilter/EnumFilter";
import { FilterBar } from "../../FilterBar/FilterBar";
import { FilterScope } from "../../FilterScope/FilterScope";
import { MoneyText } from "../../MoneyText/MoneyText";
import { Dashboard } from "../Dashboard";

const code = `
import { Table } from "@mantine/core";
import { Dashboard, DateFilter, DateText, EnumFilter, FilterBar, FilterScope, type FilterState, MoneyText, useFilters, useUrlFilterState } from "mantine-blocks";
import { type FieldDefinition, matchFilters } from "mantine-blocks/core";

const regions = [
  { value: "north", label: "North" },
  { value: "south", label: "South" },
];

const statuses = [
  { value: "paid", label: "Paid" },
  { value: "refunded", label: "Refunded" },
];

const dashboardFields: FieldDefinition[] = [
  { name: "period", label: "Period", type: "date", filterable: true },
  { name: "region", label: "Region", type: "enum", options: regions, filterable: true },
];

const orderFields: FieldDefinition[] = [{ name: "status", label: "Status", type: "enum", options: statuses, filterable: true }];

const lastThirtyDays: FilterState = {
  search: "",
  where: { field: "period", operator: "within", value: { last: 30, unit: "day" } },
};

const orders = [
  { id: 1, customer: "Atelier Lumen", paidAt: "2026-11-29", region: "north", status: "paid", amount: 129000 },
  { id: 2, customer: "Brightfold", paidAt: "2026-11-24", region: "south", status: "refunded", amount: 84000 },
  { id: 3, customer: "Cobalt & Co", paidAt: "2026-11-18", region: "north", status: "paid", amount: 45000 },
  { id: 4, customer: "Dunmore Supply", paidAt: "2026-11-09", region: "south", status: "paid", amount: 230000 },
  { id: 5, customer: "Everfield", paidAt: "2026-10-21", region: "north", status: "paid", amount: 99000 },
  { id: 6, customer: "Foxglove Studio", paidAt: "2026-10-04", region: "south", status: "refunded", amount: 150000 },
];

function OrdersTable() {
  const { search, where } = useFilters();

  const rows = orders.filter(
    (order) => order.customer.toLowerCase().includes(search.toLowerCase()) && matchFilters(order, where),
  );

  return (
    <Table
      data={{
        head: ["Customer", "Paid", "Status", "Amount"],
        body: rows.map((order) => [
          order.customer,
          <DateText key="paidAt" value={order.paidAt} />,
          statuses.find((status) => status.value === order.status)?.label,
          <MoneyText key="amount" amount={order.amount} currency="EUR" />,
        ]),
      }}
    />
  );
}

function Demo() {
  const salesState = useUrlFilterState("sales", lastThirtyDays);
  const ordersState = useUrlFilterState("orders");

  return (
    <Dashboard fields={dashboardFields} {...salesState}>
      <Dashboard.Toolbar>
        <DateFilter field="period" label="Period" />
        <EnumFilter field="region" label="Region" options={regions} />
      </Dashboard.Toolbar>

      <FilterScope fields={orderFields} map={{ period: "paidAt", region: "region" }} {...ordersState}>
        <FilterBar searchPlaceholder="Search customers" />
        <OrdersTable />
      </FilterScope>
    </Dashboard>
  );
}
`;

const regions = [
	{ value: "north", label: "North" },
	{ value: "south", label: "South" },
];

const statuses = [
	{ value: "paid", label: "Paid" },
	{ value: "refunded", label: "Refunded" },
];

const dashboardFields: FieldDefinition[] = [
	{ name: "period", label: "Period", type: "date", filterable: true },
	{ name: "region", label: "Region", type: "enum", options: regions, filterable: true },
];

const orderFields: FieldDefinition[] = [
	{ name: "status", label: "Status", type: "enum", options: statuses, filterable: true },
];

const lastThirtyDays: FilterState = {
	search: "",
	where: { field: "period", operator: "within", value: { last: 30, unit: "day" } },
};

const orders = [
	{ id: 1, customer: "Atelier Lumen", paidAt: "2026-11-29", region: "north", status: "paid", amount: 129000 },
	{ id: 2, customer: "Brightfold", paidAt: "2026-11-24", region: "south", status: "refunded", amount: 84000 },
	{ id: 3, customer: "Cobalt & Co", paidAt: "2026-11-18", region: "north", status: "paid", amount: 45000 },
	{ id: 4, customer: "Dunmore Supply", paidAt: "2026-11-09", region: "south", status: "paid", amount: 230000 },
	{ id: 5, customer: "Everfield", paidAt: "2026-10-21", region: "north", status: "paid", amount: 99000 },
	{ id: 6, customer: "Foxglove Studio", paidAt: "2026-10-04", region: "south", status: "refunded", amount: 150000 },
];

function OrdersTable() {
	const { search, where } = useFilters();

	const rows = orders.filter(
		(order) => order.customer.toLowerCase().includes(search.toLowerCase()) && matchFilters(order, where),
	);

	return (
		<Table
			data={{
				head: ["Customer", "Paid", "Status", "Amount"],
				body: rows.map((order) => [
					order.customer,
					<DateText key="paidAt" value={order.paidAt} />,
					statuses.find((status) => status.value === order.status)?.label,
					<MoneyText key="amount" amount={order.amount} currency="EUR" />,
				]),
			}}
		/>
	);
}

function Demo() {
	const salesState = useUrlFilterState("sales", lastThirtyDays);
	const ordersState = useUrlFilterState("orders");

	return (
		<Dashboard fields={dashboardFields} {...salesState}>
			<Dashboard.Toolbar>
				<DateFilter field="period" label="Period" />
				<EnumFilter field="region" label="Region" options={regions} />
			</Dashboard.Toolbar>

			<FilterScope fields={orderFields} map={{ period: "paidAt", region: "region" }} {...ordersState}>
				<FilterBar searchPlaceholder="Search customers" />
				<OrdersTable />
			</FilterScope>
		</Dashboard>
	);
}

export const table: MantineDemo = { type: "code", component: Demo, code };
