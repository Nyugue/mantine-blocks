import { RelationFilter, type RelationFilterProps, useFieldCondition } from "mantine-blocks";
import { type Identifier, useGetMany } from "ra-core";
import { useReferenceOptions } from "./ReferenceSelect";

export function ReferenceFilter({
	reference,
	...props
}: Omit<RelationFilterProps, "options" | "search"> & { reference: string }) {
	const [condition] = useFieldCondition(props.field);
	const ids = Array.isArray(condition?.value) ? (condition.value as Identifier[]) : [];
	const { data: held = [] } = useGetMany(reference, { ids }, { enabled: ids.length > 0 });
	const { option, recents, search } = useReferenceOptions(reference);

	const options = [
		...held.map(option),
		...recents.filter((recent) => !held.some((record) => String(record.id) === recent.id)),
	];

	return <RelationFilter {...props} options={options} search={search} />;
}
