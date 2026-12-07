import { useQuery } from "@tanstack/react-query";
import { useCallback, useRef } from "react";
import type { EntityOption } from "../shared/entitySearch.js";
import { type RecordId, type ResourceDefinition, useResourceDefinition } from "../shared/resources.js";
import { useFormatSettings } from "../theme/BlocksProvider.js";
import { listQuery, useResourceLoader, whereOf } from "./resourceData.js";
import { titleOf } from "./resourceRecord.js";

const pageSize = 10;

const noRecords: { id: RecordId }[] = [];

export function useResourceOptions(resource: string | ResourceDefinition) {
	const definition = useResourceDefinition(resource);
	const load = useResourceLoader();
	const [{ timeZone }] = useFormatSettings();
	const found = useRef(new Map<string, RecordId>());
	const { data } = useQuery(listQuery(definition, { page: 1, pageSize }, timeZone));
	const first = data?.records ?? noRecords;

	const optionOf = useCallback(
		(record: { id: RecordId }): EntityOption => ({
			id: String(record.id),
			name: titleOf(definition, record) ?? String(record.id),
		}),
		[definition],
	);

	const search = useCallback(
		async (text: string) => {
			const { records } = await load.list(definition, {
				where: whereOf(definition, { search: text }),
				page: 1,
				pageSize,
			});

			for (const record of records) if (record.id !== undefined) found.current.set(String(record.id), record.id);

			return records.map(optionOf);
		},
		[load, definition, optionOf],
	);

	const keyOf = useCallback(
		(id: string): RecordId => first.find((record) => String(record.id) === id)?.id ?? found.current.get(id) ?? id,
		[first],
	);

	return { recents: first.map(optionOf), search, optionOf, keyOf };
}
