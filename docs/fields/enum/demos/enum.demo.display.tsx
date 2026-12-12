import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { FieldValue } from "mantine-blocks";

const statuses = [
  { value: "draft", label: "Draft" },
  { value: "sent", label: "Sent" },
  { value: "paid", label: "Paid" },
];

function Demo() {
  return <FieldValue type="enum" value="paid" options={statuses} statusNamespace="invoice" />;
}
`;

const statuses = [
	{ value: "draft", label: "Draft" },
	{ value: "sent", label: "Sent" },
	{ value: "paid", label: "Paid" },
];

function Demo() {
	return <FieldValue type="enum" value="paid" options={statuses} statusNamespace="invoice" />;
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
