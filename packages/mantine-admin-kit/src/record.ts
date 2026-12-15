import type { ResourceDefinition as CoreResourceDefinition, RaRecord } from "ra-core";
import type { ResourceDefinition } from "./defineResource";

export const valueAt = (record: RaRecord | undefined, path: string) =>
	path.split(".").reduce<unknown>((value, key) => (value as Record<string, unknown> | undefined)?.[key], record);

const namingFields = ["name", "title", "label", "reference"];

export const titleOf = ({ title, fields }: ResourceDefinition) =>
	title ?? namingFields.find((name) => fields.some((field) => field.name === name));

export function recordName(
	{ recordRepresentation }: Pick<CoreResourceDefinition, "recordRepresentation">,
	record: RaRecord,
) {
	if (typeof recordRepresentation === "function") {
		return String(recordRepresentation(record));
	}

	if (typeof recordRepresentation === "string") {
		return String(valueAt(record, recordRepresentation) ?? "");
	}

	const named = namingFields
		.map((field) => record[field])
		.find((value) => value !== null && value !== undefined && value !== "");

	return named === undefined ? `#${record.id}` : String(named);
}
