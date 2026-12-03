import type { FieldDefinition } from "mantine-blocks/core";
import { z } from "zod";
import { countries, customerStatuses, plans } from "./data";

const regions = new Intl.DisplayNames("en", { type: "region" });

const options = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));

const statusOptions = options(customerStatuses);
const planOptions = Object.entries(plans).map(([value, { label }]) => ({ value, label }));
const countryOptions = countries.map((code) => ({ value: code, label: regions.of(code) ?? code }));

export const customerFields: FieldDefinition[] = [
	{ name: "name", label: "Customer", type: "text", sortable: true },
	{ name: "email", label: "Billing email", type: "text" },
	{ name: "status", label: "Status", type: "enum", options: statusOptions, statusNamespace: "customer" },
	{ name: "plan", label: "Plan", type: "enum", options: planOptions },
	{ name: "mrr", label: "MRR", type: "money", currency: "EUR", sortable: true },
	{ name: "seats", label: "Seats", type: "number", sortable: true },
	{ name: "country", label: "Country", type: "enum", options: countryOptions },
	{ name: "ownerId", label: "Owner", type: "relation", resource: "staff" },
	{ name: "lastSeenAt", label: "Last seen", type: "datetime", sortable: true },
	{ name: "createdAt", label: "Customer since", type: "datetime", sortable: true },
];

export const customerSchema = z.object({
	name: z.string().trim().min(1, "Enter the company name"),
	email: z.email("Enter a billing email"),
	country: z.string("Pick a country"),
	plan: z.enum(["starter", "team", "business"], "Pick a plan"),
	seats: z.number("Enter the number of seats").int().min(1, "Keep at least 1 seat"),
	ownerId: z.string("Pick an owner"),
});

export const customerSections = [
	{ title: "Company", description: "Shown on invoices and statements", fields: ["name", "email", "country"] },
	{ title: "Subscription", description: "Billed per seat each month", fields: ["plan", "seats", "ownerId"] },
];

export { countryOptions, planOptions };
