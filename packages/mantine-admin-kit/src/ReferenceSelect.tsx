import { EntitySelect, type EntitySelectProps, type FieldTypeInputProps } from "mantine-blocks";
import {
	type Identifier,
	type RaRecord,
	useDataProvider,
	useGetList,
	useGetRecordRepresentation,
	useGetResourceLabel,
	useReference,
	useTranslate,
} from "ra-core";
import { useState } from "react";

interface RecordOption {
	id: string;
	name: string;
	record: RaRecord;
}

const pageSize = 25;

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
	const dataProvider = useDataProvider();
	const translate = useTranslate();
	const getResourceLabel = useGetResourceLabel();
	const getRecordRepresentation = useGetRecordRepresentation(reference);
	const id = value === null || value === undefined || value === "" ? undefined : (value as Identifier);
	const { referenceRecord } = useReference({ reference, id: id ?? "", options: { enabled: id !== undefined } });
	const { data: first = [] } = useGetList(reference, { pagination: { page: 1, perPage: pageSize } });
	const [picked, setPicked] = useState<RecordOption | null>(null);

	const option = (record: RaRecord): RecordOption => ({
		id: String(record.id),
		name: String(getRecordRepresentation(record)),
		record,
	});

	const selected = referenceRecord ? option(referenceRecord) : picked;

	return (
		<EntitySelect
			{...props}
			value={selected?.record.id === id ? selected : null}
			onChange={(next) => {
				setPicked(next as RecordOption | null);
				onChange(next ? (next as RecordOption).record.id : null);
			}}
			recents={first.map(option)}
			search={async (q) =>
				(
					await dataProvider.getList(reference, {
						filter: { q },
						pagination: { page: 1, perPage: pageSize },
						sort: { field: "id", order: "ASC" },
					})
				).data.map(option)
			}
			recentLabel={getResourceLabel(reference, 2)}
			emptyLabel={translate("ra.navigation.no_results", { name: getResourceLabel(reference, 0) })}
			searchingLabel={translate("ra.page.loading")}
			nothingFoundLabel={() => translate("ra.navigation.no_results", { name: getResourceLabel(reference, 0) })}
			clearLabel={translate("ra.action.clear_input_value")}
		/>
	);
}
