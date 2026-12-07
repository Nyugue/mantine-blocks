import { useUncontrolled } from "@mantine/hooks";
import { useCallback } from "react";
import type { EntityOption } from "../shared/entitySearch.js";
import type { RecordId } from "../shared/resources.js";
import { useResourceOptions } from "./resourceOptions.js";
import { useRecordTitle } from "./resourceRecord.js";

export interface UseResourceSelectOptions {
	/** The resource to pick a record of, by the name it's registered under. Its `title` field names each record, `search` says where typed text looks, and its first page is listed before anything is typed. */
	resource: string;
	/** The picked record's id */
	value?: RecordId | null;
	defaultValue?: RecordId | null;
	onChange?: (value: RecordId | null) => void;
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
	const [id, setId] = useUncontrolled<RecordId | null>({ value, defaultValue, finalValue: null, onChange });
	const { recents, search, keyOf } = useResourceOptions(resource);
	const { label } = useRecordTitle(resource, id ?? undefined);

	const change = useCallback((option: EntityOption | null) => setId(option && keyOf(option.id)), [setId, keyOf]);

	return {
		props: { search, recents, value: id === null ? null : { id: String(id), name: label }, onChange: change },
	};
}
