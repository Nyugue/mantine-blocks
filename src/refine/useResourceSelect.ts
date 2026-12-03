import { useUncontrolled } from "@mantine/hooks";
import type { BaseKey } from "@refinedev/core";
import { useCallback } from "react";
import type { EntityOption } from "../shared/entitySearch.js";
import { useResourceOptions } from "./resourceOptions.js";
import { useResourceRecord } from "./resourceRecord.js";

export interface UseResourceSelectOptions {
	/** The Refine resource to pick a record of. Its `meta.title` field names each record, `meta.search` says where typed text looks, and its first page is listed before anything is typed. */
	resource: string;
	/** The picked record's id */
	value?: BaseKey | null;
	defaultValue?: BaseKey | null;
	onChange?: (value: BaseKey | null) => void;
}

export interface UseResourceSelectResult {
	/** `search`, `recents`, `value` and `onChange`, for `EntitySelect` */
	props: {
		search: (query: string) => Promise<EntityOption[]>;
		recents: EntityOption[];
		value: EntityOption | null;
		onChange: (option: EntityOption | null) => void;
	};
}

export function useResourceSelect({
	resource,
	value,
	defaultValue,
	onChange,
}: UseResourceSelectOptions): UseResourceSelectResult {
	const [id, setId] = useUncontrolled<BaseKey | null>({ value, defaultValue, finalValue: null, onChange });
	const { recents, search, keyOf } = useResourceOptions(resource);
	const { label } = useResourceRecord(resource, id ?? undefined);

	const change = useCallback((option: EntityOption | null) => setId(option && keyOf(option.id)), [setId, keyOf]);

	return {
		props: { search, recents, value: id === null ? null : { id: String(id), name: label }, onChange: change },
	};
}
