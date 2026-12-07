import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { FilterBar, RecordTable, useFieldColumns, useView, ViewScope, type ViewSort } from "mantine-blocks";
import { type FieldDefinition, matchFilters } from "mantine-blocks/core";

const code = `
import { Stack } from "@mantine/core";
import { FilterBar, RecordTable, useFieldColumns, useView, ViewScope, type ViewSort } from "mantine-blocks";
import { type FieldDefinition, matchFilters } from "mantine-blocks/core";

interface Order {
  id: string;
  customer: string;
  status: string;
  items: number;
  total: number;
  placedAt: string;
}

// Tones come from BlocksProvider: statuses={{ order: { pending: "warning", paid: "success", canceled: "neutral" } }}
const fields: FieldDefinition[] = [
  { name: "id", label: "Order", type: "text", filterable: true },
  { name: "customer", label: "Customer", type: "text", sortable: true, filterable: true },
  {
    name: "status",
    label: "Status",
    type: "enum",
    filterable: true,
    statusNamespace: "order",
    options: [
      { value: "pending", label: "Pending" },
      { value: "paid", label: "Paid" },
      { value: "canceled", label: "Canceled" },
    ],
  },
  { name: "total", label: "Total", type: "money", currency: "EUR", sortable: true, filterable: true },
  { name: "placedAt", label: "Placed", type: "datetime", sortable: true, filterable: true },
];

const orders: Order[] = [
  { id: "ORD-1048", customer: "Acme Logistics", status: "pending", items: 3, total: 29900, placedAt: "2026-11-30T09:12:00Z" },
  { id: "ORD-1047", customer: "Orbit Foods", status: "paid", items: 12, total: 118000, placedAt: "2026-11-28T14:40:00Z" },
  { id: "ORD-1046", customer: "Kestrel Labs", status: "canceled", items: 1, total: 4900, placedAt: "2026-11-25T08:05:00Z" },
  { id: "ORD-1045", customer: "Harbour & Co", status: "paid", items: 6, total: 56400, placedAt: "2026-11-24T16:30:00Z" },
  { id: "ORD-1044", customer: "Juniper Studio", status: "paid", items: 2, total: 15800, placedAt: "2026-11-21T11:00:00Z" },
  { id: "ORD-1043", customer: "Acme Logistics", status: "pending", items: 8, total: 73200, placedAt: "2026-11-19T10:20:00Z" },
  { id: "ORD-1042", customer: "Orbit Foods", status: "paid", items: 4, total: 31600, placedAt: "2026-11-17T13:45:00Z" },
];

const by =
  ({ field, direction }: ViewSort) =>
  (first: Order, second: Order) => {
    const [a, b] = [first[field as keyof Order], second[field as keyof Order]];

    return (a < b ? -1 : a > b ? 1 : 0) * (direction === "asc" ? 1 : -1);
  };

function OrdersTable() {
  const { state } = useView();
  const table = useFieldColumns<Order>([
    { field: "id", width: 120 },
    "customer",
    "status",
    { accessor: "items", title: "Items", textAlign: "right" },
    "total",
    "placedAt",
  ]);

  const matching = orders.filter(
    (order) => order.customer.toLowerCase().includes(state.search.toLowerCase()) && matchFilters(order, state.where),
  );
  const sorted = state.sort ? matching.toSorted(by(state.sort)) : matching;
  const records = sorted.slice((state.page - 1) * state.pageSize, state.page * state.pageSize);

  return <RecordTable withTableBorder borderRadius="md" records={records} totalRecords={matching.length} {...table} />;
}

function Demo() {
  return (
    <ViewScope fields={fields} defaultValue={{ sort: { field: "placedAt", direction: "desc" }, pageSize: 5 }}>
      <Stack>
        <FilterBar />
        <OrdersTable />
      </Stack>
    </ViewScope>
  );
}
`;

interface Order {
	id: string;
	customer: string;
	status: string;
	items: number;
	total: number;
	placedAt: string;
}

const fields: FieldDefinition[] = [
	{ name: "id", label: "Order", type: "text", filterable: true },
	{ name: "customer", label: "Customer", type: "text", sortable: true, filterable: true },
	{
		name: "status",
		label: "Status",
		type: "enum",
		filterable: true,
		statusNamespace: "order",
		options: [
			{ value: "pending", label: "Pending" },
			{ value: "paid", label: "Paid" },
			{ value: "canceled", label: "Canceled" },
		],
	},
	{ name: "total", label: "Total", type: "money", currency: "EUR", sortable: true, filterable: true },
	{ name: "placedAt", label: "Placed", type: "datetime", sortable: true, filterable: true },
];

const orders: Order[] = [
	{
		id: "ORD-1048",
		customer: "Acme Logistics",
		status: "pending",
		items: 3,
		total: 29900,
		placedAt: "2026-11-30T09:12:00Z",
	},
	{
		id: "ORD-1047",
		customer: "Orbit Foods",
		status: "paid",
		items: 12,
		total: 118000,
		placedAt: "2026-11-28T14:40:00Z",
	},
	{
		id: "ORD-1046",
		customer: "Kestrel Labs",
		status: "canceled",
		items: 1,
		total: 4900,
		placedAt: "2026-11-25T08:05:00Z",
	},
	{
		id: "ORD-1045",
		customer: "Harbour & Co",
		status: "paid",
		items: 6,
		total: 56400,
		placedAt: "2026-11-24T16:30:00Z",
	},
	{
		id: "ORD-1044",
		customer: "Juniper Studio",
		status: "paid",
		items: 2,
		total: 15800,
		placedAt: "2026-11-21T11:00:00Z",
	},
	{
		id: "ORD-1043",
		customer: "Acme Logistics",
		status: "pending",
		items: 8,
		total: 73200,
		placedAt: "2026-11-19T10:20:00Z",
	},
	{ id: "ORD-1042", customer: "Orbit Foods", status: "paid", items: 4, total: 31600, placedAt: "2026-11-17T13:45:00Z" },
];

const by =
	({ field, direction }: ViewSort) =>
	(first: Order, second: Order) => {
		const [a, b] = [first[field as keyof Order], second[field as keyof Order]];

		return (a < b ? -1 : a > b ? 1 : 0) * (direction === "asc" ? 1 : -1);
	};

function OrdersTable() {
	const { state } = useView();
	const table = useFieldColumns<Order>([
		{ field: "id", width: 120 },
		"customer",
		"status",
		{ accessor: "items", title: "Items", textAlign: "right" },
		"total",
		"placedAt",
	]);

	const matching = orders.filter(
		(order) => order.customer.toLowerCase().includes(state.search.toLowerCase()) && matchFilters(order, state.where),
	);
	const sorted = state.sort ? matching.toSorted(by(state.sort)) : matching;
	const records = sorted.slice((state.page - 1) * state.pageSize, state.page * state.pageSize);

	return <RecordTable withTableBorder borderRadius="md" records={records} totalRecords={matching.length} {...table} />;
}

function Demo() {
	return (
		<ViewScope fields={fields} defaultValue={{ sort: { field: "placedAt", direction: "desc" }, pageSize: 5 }}>
			<Stack>
				<FilterBar />
				<OrdersTable />
			</Stack>
		</ViewScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
