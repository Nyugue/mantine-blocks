import type { MantineDemo } from "@mantinex/demo";
import { IconSend } from "@tabler/icons-react";
import { useState } from "react";
import type { FieldDefinition } from "../../../core/filters";
import { Panel } from "../../Panel/Panel";
import { RecordDetails } from "../../RecordDetails/RecordDetails";
import { RecordTable } from "../../RecordTable/RecordTable";
import { StatusBadge } from "../../StatusBadge/StatusBadge";
import { DetailPage } from "../DetailPage";

const code = `
import { IconSend } from "@tabler/icons-react";
import { useState } from "react";
import { DetailPage, type FieldDefinition, Panel, RecordDetails, RecordTable, StatusBadge } from "mantine-blocks";

const fields: FieldDefinition[] = [
  { name: "email", label: "Email", type: "email" },
  {
    name: "plan",
    label: "Plan",
    type: "enum",
    options: [
      { value: "starter", label: "Starter" },
      { value: "team", label: "Team" },
      { value: "business", label: "Business" },
    ],
  },
  { name: "seats", label: "Seats", type: "number" },
  { name: "country", label: "Country", type: "country" },
  { name: "createdAt", label: "Customer since", type: "date", disabled: true },
];

const invoices = [
  { id: "in_1042", issuedAt: "2026-11-28", total: 129000, status: "sent" },
  { id: "in_0987", issuedAt: "2026-10-28", total: 129000, status: "paid" },
  { id: "in_0931", issuedAt: "2026-09-28", total: 96000, status: "paid" },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Demo() {
  const [customer, setCustomer] = useState({
    name: "Acme Logistics",
    status: "active",
    email: "billing@acme.example",
    plan: "team",
    seats: 12,
    country: "FR",
    createdAt: "2025-03-04",
  });

  return (
    <DetailPage
      back={{ label: "Customers", href: "/customers" }}
      title={customer.name}
      status={<StatusBadge namespace="customer" value={customer.status} />}
      actions={[{ id: "send-statement", label: "Send statement", icon: <IconSend size="1em" />, run: () => wait(600) }]}
      aside={
        <RecordDetails
          record={customer}
          fields={fields}
          onSave={async (field, value) => {
            await wait(600);
            setCustomer((current) => ({ ...current, [field.name]: value }));
          }}
        />
      }
    >
      <Panel title="Invoices" bodyPadding={0}>
        <RecordTable
          records={invoices}
          columns={[
            { accessor: "id", title: "Invoice" },
            { accessor: "issuedAt", title: "Issued", type: "date" },
            { accessor: "total", type: "money", currency: "EUR" },
            { accessor: "status", type: "enum", statusNamespace: "invoice" },
          ]}
        />
      </Panel>
    </DetailPage>
  );
}
`;

const fields: FieldDefinition[] = [
	{ name: "email", label: "Email", type: "email" },
	{
		name: "plan",
		label: "Plan",
		type: "enum",
		options: [
			{ value: "starter", label: "Starter" },
			{ value: "team", label: "Team" },
			{ value: "business", label: "Business" },
		],
	},
	{ name: "seats", label: "Seats", type: "number" },
	{ name: "country", label: "Country", type: "country" },
	{ name: "createdAt", label: "Customer since", type: "date", disabled: true },
];

const invoices = [
	{ id: "in_1042", issuedAt: "2026-11-28", total: 129000, status: "sent" },
	{ id: "in_0987", issuedAt: "2026-10-28", total: 129000, status: "paid" },
	{ id: "in_0931", issuedAt: "2026-09-28", total: 96000, status: "paid" },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Demo() {
	const [customer, setCustomer] = useState({
		name: "Acme Logistics",
		status: "active",
		email: "billing@acme.example",
		plan: "team",
		seats: 12,
		country: "FR",
		createdAt: "2025-03-04",
	});

	return (
		<DetailPage
			back={{ label: "Customers", href: "#customers" }}
			title={customer.name}
			status={<StatusBadge namespace="customer" value={customer.status} />}
			actions={[{ id: "send-statement", label: "Send statement", icon: <IconSend size="1em" />, run: () => wait(600) }]}
			aside={
				<RecordDetails
					record={customer}
					fields={fields}
					onSave={async (field, value) => {
						await wait(600);
						setCustomer((current) => ({ ...current, [field.name]: value }));
					}}
				/>
			}
		>
			<Panel title="Invoices" bodyPadding={0}>
				<RecordTable
					records={invoices}
					columns={[
						{ accessor: "id", title: "Invoice" },
						{ accessor: "issuedAt", title: "Issued", type: "date" },
						{ accessor: "total", type: "money", currency: "EUR" },
						{ accessor: "status", type: "enum", statusNamespace: "invoice" },
					]}
				/>
			</Panel>
		</DetailPage>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
