import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { FieldValue } from "mantine-blocks";

const channels = [
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS" },
  { value: "push", label: "Push" },
];

function Demo() {
  return <FieldValue type="multienum" value={["email", "sms"]} options={channels} />;
}
`;

const channels = [
	{ value: "email", label: "Email" },
	{ value: "sms", label: "SMS" },
	{ value: "push", label: "Push" },
];

function Demo() {
	return <FieldValue type="multienum" value={["email", "sms"]} options={channels} />;
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
