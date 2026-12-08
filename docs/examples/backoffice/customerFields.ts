import type { FieldDefinition } from "mantine-blocks/core";
import { z } from "zod";
import { countries, customerStatuses, plans } from "./data";

const regions = new Intl.DisplayNames("en", { type: "region" });

const options = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));

const statusOptions = options(customerStatuses);
const planOptions = Object.entries(plans).map(([value, { label }]) => ({ value, label }));
const countryOptions = countries.map((code) => ({ value: code, label: regions.of(code) ?? code }));

export const customerFields: FieldDefinition[] = [
	{ name: "name", label: "Customer", type: "text", sortable: true, required: true, filterable: true },
	{ name: "email", label: "Billing email", type: "text", required: true, filterable: true },
	{
		name: "status",
		label: "Status",
		type: "enum",
		options: statusOptions,
		statusNamespace: "customer",
		filterable: true,
	},
	{ name: "plan", label: "Plan", type: "enum", options: planOptions, required: true, filterable: true },
	{ name: "mrr", label: "MRR", type: "money", currency: "EUR", sortable: true, filterable: true },
	{ name: "seats", label: "Seats", type: "number", sortable: true, required: true, filterable: true },
	{ name: "country", label: "Country", type: "enum", options: countryOptions, required: true, filterable: true },
	{ name: "taxExempt", label: "Tax exempt", type: "checkbox", description: "Invoices carry no VAT", filterable: true },
	{
		name: "taxCertificate",
		label: "Exemption certificate",
		type: "text",
		placeholder: "EX-000000",
		required: true,
		visibleWhen: (customer) => customer.taxExempt === true,
	},
	{ name: "ownerId", label: "Owner", type: "relation", resource: "staff", required: true, filterable: true },
	{ name: "lastSeenAt", label: "Last seen", type: "datetime", sortable: true, filterable: true },
	{ name: "createdAt", label: "Customer since", type: "datetime", sortable: true, filterable: true },
];

export const customerSchema = z
	.looseObject({
		email: z.email("Enter a billing email"),
		seats: z.number().int().min(1, "Keep at least 1 seat"),
	})
	.transform((customer) => (customer.taxExempt ? customer : { ...customer, taxCertificate: null }));

export const customerSections = [
	{ title: "Company", description: "Shown on invoices and statements", fields: ["name", "email", "country"] },
	{ title: "Subscription", description: "Billed per seat each month", fields: ["plan", "seats", "ownerId"] },
	{ title: "Tax", description: "What invoices charge on top", fields: ["taxExempt", "taxCertificate"] },
];

export { countryOptions, planOptions };
