import type { MantineDemo } from "@mantinex/demo";
import type { FieldDefinition } from "../../../core/filters";
import { RecordDetails } from "../RecordDetails";

const customer = {
	name: "Acme Logistics",
	email: "billing@acme.example",
	plan: "team",
	city: "Lyon",
	country: "FR",
	firstSeen: "2025-03-04T10:00:00Z",
	totalSpent: 482000,
	notes: null,
};

const fields: FieldDefinition[] = [
	{ name: "name", label: "Name", type: "text" },
	{ name: "email", label: "Email", type: "email" },
	{ name: "plan", label: "Plan", type: "enum", options: [{ value: "team", label: "Team" }] },
	{ name: "city", label: "City", type: "text" },
	{ name: "country", label: "Country", type: "country" },
	{ name: "firstSeen", label: "First seen", type: "date" },
	{ name: "totalSpent", label: "Total spent", type: "money" },
	{ name: "notes", label: "Notes", type: "longtext" },
];

const groups = [
	{ title: "Identity", fields: ["name", "email", "plan"] },
	{ title: "Address", fields: ["city", "country"] },
	{ title: "Stats", fields: ["firstSeen", "totalSpent"] },
	{ title: "Notes", fields: ["notes"] },
];

const code = `
import { RecordDetails } from "mantine-blocks";

const sections = [
  { title: "Identity", fields: ["name", "email", "plan"] },
  { title: "Address", fields: ["city", "country"] },
  { title: "Stats", fields: ["firstSeen", "totalSpent"] },
  // Left out while the customer has no notes
  { title: "Notes", fields: ["notes"] },
];

function Demo() {
  return <RecordDetails record={customer} fields={fields} sections={sections} />;
}
`;

function Demo() {
	return <RecordDetails record={customer} fields={fields} sections={groups} w={360} maw="100%" />;
}

export const sections: MantineDemo = { type: "code", component: Demo, code, centered: true };
