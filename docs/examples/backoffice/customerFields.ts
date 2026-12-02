import type { FieldDefinition } from "mantine-blocks/core";
import { useMemo } from "react";
import { countries, customerStatuses, plans, type Staff } from "./data";

const regions = new Intl.DisplayNames("en", { type: "region" });

const options = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));

const statusOptions = options(customerStatuses);
const planOptions = Object.entries(plans).map(([value, { label }]) => ({ value, label }));
const countryOptions = countries.map((code) => ({ value: code, label: regions.of(code) ?? code }));

export function useCustomerFields(staff: Staff[]) {
	return useMemo(
		(): FieldDefinition[] => [
			{ name: "name", label: "Customer", type: "text", sortable: true },
			{ name: "status", label: "Status", type: "enum", options: statusOptions, statusNamespace: "customer" },
			{ name: "plan", label: "Plan", type: "enum", options: planOptions },
			{ name: "mrr", label: "MRR", type: "money", currency: "EUR", sortable: true },
			{ name: "seats", label: "Seats", type: "number", sortable: true },
			{ name: "country", label: "Country", type: "enum", options: countryOptions },
			{
				name: "ownerId",
				label: "Owner",
				type: "relation",
				options: staff.map(({ id, name }) => ({ value: id, label: name })),
			},
			{ name: "lastSeenAt", label: "Last seen", type: "date", sortable: true },
			{ name: "createdAt", label: "Customer since", type: "date", sortable: true },
		],
		[staff],
	);
}

export { countryOptions, planOptions };
