import type { MantineDemo } from "@mantinex/demo";
import { type Invoice, InvoicesTable } from "../InvoicesTable";

const invoices: Invoice[] = [
	{ id: 2, number: "INV-2026-0048", issuedAt: "2026-12-01", amount: 12000, currency: "EUR", status: "due" },
	{ id: 1, number: "INV-2026-0047", issuedAt: "2026-11-01", amount: 12000, currency: "EUR", status: "paid" },
];

const statusLabels = { paid: "Paid", due: "Due" };

async function fetchInvoice(invoice: Invoice) {
	const text = `${invoice.number}: ${invoice.amount / 100} ${invoice.currency}`;

	return new File([text], `${invoice.number}.txt`, { type: "text/plain" });
}

function Demo() {
	return (
		<InvoicesTable
			withTableBorder
			borderRadius="md"
			invoices={invoices}
			statusLabels={statusLabels}
			onDownload={fetchInvoice}
		/>
	);
}

const code = `
import { type Invoice, InvoicesTable } from "mantine-saas-kit";

const invoices: Invoice[] = [
  { id: 2, number: "INV-2026-0048", issuedAt: "2026-12-01", amount: 12000, currency: "EUR", status: "due" },
  { id: 1, number: "INV-2026-0047", issuedAt: "2026-11-01", amount: 12000, currency: "EUR", status: "paid" },
];

const statusLabels = { paid: "Paid", due: "Due" };

async function fetchInvoice(invoice: Invoice) {
  const text = \`\${invoice.number}: \${invoice.amount / 100} \${invoice.currency}\`;

  return new File([text], \`\${invoice.number}.txt\`, { type: "text/plain" });
}

function Demo() {
  return (
    <InvoicesTable
      withTableBorder
      borderRadius="md"
      invoices={invoices}
      statusLabels={statusLabels}
      onDownload={fetchInvoice}
    />
  );
}
`;

export const download: MantineDemo = { type: "code", component: Demo, code };
