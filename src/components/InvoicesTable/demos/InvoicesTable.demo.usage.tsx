import type { MantineDemo } from "@mantinex/demo";
import { type Invoice, InvoicesTable } from "../InvoicesTable";

const day = 86_400_000;
const now = Date.now();

const invoices: Invoice[] = [
	{
		id: 4,
		number: "INV-2026-0048",
		issuedAt: new Date(now - 2 * day),
		amount: 12000,
		currency: "EUR",
		status: "due",
		href: "#",
	},
	{
		id: 3,
		number: "INV-2026-0047",
		issuedAt: new Date(now - 32 * day),
		amount: 12000,
		currency: "EUR",
		status: "paid",
		href: "#",
	},
	{
		id: 2,
		number: "INV-2026-0046",
		issuedAt: new Date(now - 62 * day),
		amount: 9600,
		currency: "EUR",
		status: "paid",
		href: "#",
	},
	{
		id: 1,
		number: "INV-2026-0045",
		issuedAt: new Date(now - 92 * day),
		amount: 9600,
		currency: "EUR",
		status: "overdue",
		href: "#",
	},
];

const statusLabels = { paid: "Paid", due: "Due", overdue: "Overdue" };

function Demo() {
	return <InvoicesTable withTableBorder borderRadius="md" invoices={invoices} statusLabels={statusLabels} />;
}

const code = `
import { type Invoice, InvoicesTable } from "mantine-blocks/datatable";

const day = 86_400_000;
const now = Date.now();

const invoices: Invoice[] = [
  { id: 4, number: "INV-2026-0048", issuedAt: new Date(now - 2 * day), amount: 12000, currency: "EUR", status: "due", href: "#" },
  { id: 3, number: "INV-2026-0047", issuedAt: new Date(now - 32 * day), amount: 12000, currency: "EUR", status: "paid", href: "#" },
  { id: 2, number: "INV-2026-0046", issuedAt: new Date(now - 62 * day), amount: 9600, currency: "EUR", status: "paid", href: "#" },
  { id: 1, number: "INV-2026-0045", issuedAt: new Date(now - 92 * day), amount: 9600, currency: "EUR", status: "overdue", href: "#" },
];

const statusLabels = { paid: "Paid", due: "Due", overdue: "Overdue" };

function Demo() {
  return <InvoicesTable withTableBorder borderRadius="md" invoices={invoices} statusLabels={statusLabels} />;
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
