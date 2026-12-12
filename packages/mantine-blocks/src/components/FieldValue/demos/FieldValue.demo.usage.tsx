import type { MantineDemo } from "@mantinex/demo";
import { FieldValue, type FieldValueProps } from "../FieldValue";

const code = (props: Record<string, unknown>) => `
import { FieldValue } from "mantine-blocks";

function Demo() {
  return <FieldValue type="${props.type}" value={${JSON.stringify(samples[String(props.type)])}}${props.type === "money" ? ' currency="EUR"' : ""}${props.type === "enum" ? ' statusNamespace="invoice"' : ""} />;
}
`;

const samples: Record<string, unknown> = {
	text: "Acme Logistics",
	number: 12840,
	money: 129900,
	date: "2026-12-08",
	datetime: "2026-12-08T09:30:00Z",
	duration: 5400000,
	enum: "paid",
	boolean: true,
	country: "FR",
	iban: "FR7630006000011234567890189",
	tags: ["priority", "export"],
	color: "#4c6ef5",
};

function Demo({ type = "text" }: Partial<FieldValueProps>) {
	return <FieldValue type={type} value={samples[type]} currency="EUR" statusNamespace="invoice" />;
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	centered: true,
	controls: [{ prop: "type", type: "select", initialValue: "money", libraryValue: null, data: Object.keys(samples) }],
};
