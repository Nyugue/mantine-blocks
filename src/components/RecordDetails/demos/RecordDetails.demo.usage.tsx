import type { MantineDemo } from "@mantinex/demo";
import type { FieldDefinition } from "../../../core/filters";
import { CopyableText } from "../../CopyableText/CopyableText";
import { RecordDetails, type RecordDetailsProps } from "../RecordDetails";

const invoice = {
	id: "in_1042",
	status: "sent",
	total: 129000,
	customer: { name: "Acme Logistics", email: "billing@acme.example" },
	issuedAt: "2026-11-28T09:30:00Z",
	paidAt: null,
};

const fields: FieldDefinition[] = [
	{ name: "status", label: "Status", type: "enum", statusNamespace: "invoice" },
	{ name: "total", label: "Total", type: "money" },
	{ name: "customer.name", label: "Customer", type: "text" },
	{ name: "issuedAt", label: "Issued", type: "datetime" },
	{ name: "paidAt", label: "Paid", type: "datetime" },
];

const code = `
import { CopyableText, RecordDetails } from "mantine-blocks";

const fields = [
  { name: "status", label: "Status", type: "enum", statusNamespace: "invoice" },
  { name: "total", label: "Total", type: "money" },
  { name: "customer.name", label: "Customer", type: "text" },
  { name: "issuedAt", label: "Issued", type: "datetime" },
  // Left out while the invoice is unpaid
  { name: "paidAt", label: "Paid", type: "datetime" },
];

function Demo() {
  return (
    <RecordDetails record={invoice} fields={fields}{{props}}>
      <RecordDetails.Item label="Billing email">
        <CopyableText value={invoice.customer.email} />
      </RecordDetails.Item>
    </RecordDetails>
  );
}
`;

function Demo(props: Partial<RecordDetailsProps>) {
	return (
		<RecordDetails record={invoice} fields={fields} maw={420} {...props}>
			<RecordDetails.Item label="Billing email">
				<CopyableText value={invoice.customer.email} />
			</RecordDetails.Item>
		</RecordDetails>
	);
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	centered: true,
	controls: [
		{
			prop: "orientation",
			type: "segmented",
			initialValue: "horizontal",
			libraryValue: "horizontal",
			data: ["horizontal", "vertical"],
		},
		{ prop: "withDivider", type: "boolean", initialValue: false, libraryValue: false },
		{ prop: "size", type: "size", initialValue: "sm", libraryValue: "sm" },
	],
};
