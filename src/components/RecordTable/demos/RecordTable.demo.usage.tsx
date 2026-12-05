import type { MantineDemo } from "@mantinex/demo";
import { IconExternalLink, IconX } from "@tabler/icons-react";
import { useState } from "react";
import { RecordTable } from "../RecordTable";

interface Order {
	id: number;
	customer: string;
	items: number;
	total: number;
	currency: string;
	status: string;
	placedAt: Date;
}

const day = 86_400_000;
const now = Date.now();

const initialOrders: Order[] = [
	{
		id: 1048,
		customer: "Acme Logistics",
		items: 3,
		total: 29900,
		currency: "EUR",
		status: "pending",
		placedAt: new Date(now - day / 6),
	},
	{
		id: 1047,
		customer: "Orbit Foods",
		items: 12,
		total: 118000,
		currency: "USD",
		status: "paid",
		placedAt: new Date(now - 2 * day),
	},
	{
		id: 1046,
		customer: "Kestrel Labs",
		items: 1,
		total: 4900,
		currency: "GBP",
		status: "canceled",
		placedAt: new Date(now - 9 * day),
	},
];

const statusOptions = [
	{ value: "pending", label: "Pending" },
	{ value: "paid", label: "Paid" },
	{ value: "canceled", label: "Canceled" },
];

function Demo() {
	const [orders, setOrders] = useState(initialOrders);

	const cancel = (id: number) =>
		setOrders((current) => current.map((order) => (order.id === id ? { ...order, status: "canceled" } : order)));

	return (
		<RecordTable<Order>
			withTableBorder
			borderRadius="md"
			records={orders}
			columns={[
				{ accessor: "id", title: "Order", render: (order) => `#${order.id}`, href: (order) => `#order-${order.id}` },
				{ accessor: "customer", title: "Customer", type: "text" },
				{ accessor: "items", title: "Items", type: "number" },
				{ accessor: "total", title: "Total", type: "money", currency: (order) => order.currency },
				{ accessor: "status", title: "Status", type: "enum", options: statusOptions, statusNamespace: "order" },
				{ accessor: "placedAt", title: "Placed", type: "date" },
			]}
			rowActions={(order) => [
				{
					label: `Open order #${order.id}`,
					icon: <IconExternalLink size="1em" aria-hidden />,
					href: `#order-${order.id}`,
				},
				order.status === "pending" && {
					label: `Cancel order #${order.id}`,
					icon: <IconX size="1em" aria-hidden />,
					tone: "danger",
					confirm: `${order.customer} gets an email saying so.`,
					run: () => cancel(order.id),
				},
			]}
		/>
	);
}

const code = `
import { IconExternalLink, IconX } from "@tabler/icons-react";
import { useState } from "react";
import { RecordTable } from "mantine-blocks/datatable";

interface Order {
  id: number;
  customer: string;
  items: number;
  total: number;
  currency: string;
  status: string;
  placedAt: Date;
}

const day = 86_400_000;
const now = Date.now();

const initialOrders: Order[] = [
  { id: 1048, customer: "Acme Logistics", items: 3, total: 29900, currency: "EUR", status: "pending", placedAt: new Date(now - day / 6) },
  { id: 1047, customer: "Orbit Foods", items: 12, total: 118000, currency: "USD", status: "paid", placedAt: new Date(now - 2 * day) },
  { id: 1046, customer: "Kestrel Labs", items: 1, total: 4900, currency: "GBP", status: "canceled", placedAt: new Date(now - 9 * day) },
];

const statusOptions = [
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "canceled", label: "Canceled" },
];

// Tones come from BlocksProvider: statuses={{ order: { pending: "warning", paid: "success", canceled: "neutral" } }}
function Demo() {
  const [orders, setOrders] = useState(initialOrders);

  const cancel = (id: number) =>
    setOrders((current) => current.map((order) => (order.id === id ? { ...order, status: "canceled" } : order)));

  return (
    <RecordTable<Order>
      withTableBorder
      borderRadius="md"
      records={orders}
      columns={[
        { accessor: "id", title: "Order", render: (order) => \`#\${order.id}\`, href: (order) => \`#order-\${order.id}\` },
        { accessor: "customer", title: "Customer", type: "text" },
        { accessor: "items", title: "Items", type: "number" },
        { accessor: "total", title: "Total", type: "money", currency: (order) => order.currency },
        { accessor: "status", title: "Status", type: "enum", options: statusOptions, statusNamespace: "order" },
        { accessor: "placedAt", title: "Placed", type: "date" },
      ]}
      rowActions={(order) => [
        { label: \`Open order #\${order.id}\`, icon: <IconExternalLink size="1em" aria-hidden />, href: \`#order-\${order.id}\` },
        order.status === "pending" && {
          label: \`Cancel order #\${order.id}\`,
          icon: <IconX size="1em" aria-hidden />,
          tone: "danger",
          confirm: \`\${order.customer} gets an email saying so.\`,
          run: () => cancel(order.id),
        },
      ]}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
