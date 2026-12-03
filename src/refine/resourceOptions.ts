import {
	type BaseKey,
	type BaseRecord,
	pickDataProvider,
	useDataProvider,
	useList,
	useMeta,
	useResourceParams,
} from "@refinedev/core";
import { useCallback, useRef } from "react";
import type { EntityOption } from "../shared/entitySearch.js";
import { titleOf } from "./resourceRecord.js";
import { useResourceFilters } from "./useResourceFilters.js";

const pageSize = 10;

export function useResourceOptions(resource: string) {
	const { resource: item, resources } = useResourceParams({ resource });
	const dataProvider = useDataProvider();
	const getMeta = useMeta();
	const filtersOf = useResourceFilters({ resource });
	const found = useRef(new Map<string, BaseKey>());
	const { result } = useList({ resource, pagination: { currentPage: 1, pageSize } });
	const first = result.data;

	const optionOf = useCallback(
		(record: BaseRecord): EntityOption => ({ id: String(record.id), name: titleOf(item, record) ?? String(record.id) }),
		[item],
	);

	const search = useCallback(
		async (text: string) => {
			const { data } = await dataProvider(
				pickDataProvider(item?.identifier ?? item?.name, undefined, resources),
			).getList({
				resource: item?.name ?? resource,
				pagination: { currentPage: 1, pageSize },
				filters: filtersOf({ search: text }),
				meta: getMeta({ resource: item }),
			});

			for (const record of data) if (record.id !== undefined) found.current.set(String(record.id), record.id);

			return data.map(optionOf);
		},
		[dataProvider, item, resources, resource, filtersOf, getMeta, optionOf],
	);

	const keyOf = useCallback(
		(id: string): BaseKey => first.find((record) => String(record.id) === id)?.id ?? found.current.get(id) ?? id,
		[first],
	);

	return { recents: first.map(optionOf), search, optionOf, keyOf };
}
