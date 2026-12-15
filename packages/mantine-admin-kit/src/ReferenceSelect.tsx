import {
	EntityMultiSelect,
	type EntityMultiSelectProps,
	EntitySelect,
	type EntitySelectProps,
	type FieldTypeInputProps,
} from "mantine-blocks";
import {
	type Identifier,
	type RaRecord,
	useDataProvider,
	useGetList,
	useGetMany,
	useGetRecordRepresentation,
	useGetResourceLabel,
	useReference,
	useTranslate,
} from "ra-core";
import { useCallback, useState } from "react";

interface RecordOption {
	id: string;
	name: string;
	record: RaRecord;
}

const pageSize = 25;

/** A resource's records as `EntitySelect` options: the first page, and a search through the data provider's `q` filter */
export function useReferenceOptions(reference: string) {
	const dataProvider = useDataProvider();
	const getRecordRepresentation = useGetRecordRepresentation(reference);

	const option = useCallback(
		(record: RaRecord): RecordOption => ({
			id: String(record.id),
			name: String(getRecordRepresentation(record)),
			record,
		}),
		[getRecordRepresentation],
	);

	const { data: first = [] } = useGetList(reference, { pagination: { page: 1, perPage: pageSize } });

	const search = useCallback(
		async (q: string) =>
			(
				await dataProvider.getList(reference, {
					filter: { q },
					pagination: { page: 1, perPage: pageSize },
					sort: { field: "id", order: "ASC" },
				})
			).data.map(option),
		[dataProvider, reference, option],
	);

	return { option, recents: first.map(option), search };
}

export function ReferenceSelect({
	reference,
	value,
	onChange,
	...props
}: Omit<EntitySelectProps, "value" | "onChange" | "search"> & {
	reference: string;
	value: unknown;
	onChange: FieldTypeInputProps["onChange"];
}) {
	const [picked, setPicked] = useState<RecordOption | null>(null);

	const translate = useTranslate();
	const getResourceLabel = useGetResourceLabel();
	const { option, recents, search } = useReferenceOptions(reference);
	const id = value === null || value === undefined || value === "" ? undefined : (value as Identifier);
	const { referenceRecord } = useReference({ reference, id: id ?? "", options: { enabled: id !== undefined } });

	const selected = referenceRecord ? option(referenceRecord) : picked;

	return (
		<EntitySelect
			{...props}
			value={selected?.record.id === id ? selected : null}
			onChange={(next) => {
				setPicked(next as RecordOption | null);
				onChange(next ? (next as RecordOption).record.id : null);
			}}
			recents={recents}
			search={search}
			recentLabel={getResourceLabel(reference, 2)}
			emptyLabel={translate("ra.navigation.no_results", { name: getResourceLabel(reference, 0) })}
			searchingLabel={translate("ra.page.loading")}
			nothingFoundLabel={() => translate("ra.navigation.no_results", { name: getResourceLabel(reference, 0) })}
			clearLabel={translate("ra.action.clear_input_value")}
		/>
	);
}

export function ReferenceMultiSelect({
	reference,
	value,
	onChange,
	...props
}: Omit<EntityMultiSelectProps, "value" | "onChange" | "search"> & {
	reference: string;
	value: unknown;
	onChange: FieldTypeInputProps["onChange"];
}) {
	const [picked, setPicked] = useState<RecordOption[]>([]);

	const translate = useTranslate();
	const getResourceLabel = useGetResourceLabel();
	const { option, recents, search } = useReferenceOptions(reference);
	const ids = Array.isArray(value) ? (value as Identifier[]) : [];
	const { data: records = [] } = useGetMany(reference, { ids }, { enabled: ids.length > 0 });

	const known = [...records.map(option), ...picked];

	return (
		<EntityMultiSelect
			{...props}
			value={ids.flatMap((id) => known.find((entry) => entry.record.id === id) ?? [])}
			onChange={(next) => {
				setPicked(next as RecordOption[]);
				onChange((next as RecordOption[]).map((entry) => entry.record.id));
			}}
			recents={recents}
			search={search}
			recentLabel={getResourceLabel(reference, 2)}
			emptyLabel={translate("ra.navigation.no_results", { name: getResourceLabel(reference, 0) })}
			searchingLabel={translate("ra.page.loading")}
			nothingFoundLabel={() => translate("ra.navigation.no_results", { name: getResourceLabel(reference, 0) })}
		/>
	);
}
