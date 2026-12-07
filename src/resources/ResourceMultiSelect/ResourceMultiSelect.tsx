import { type Factory, factory, useProps } from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { useQueries } from "@tanstack/react-query";
import { EntityMultiSelect, type EntityMultiSelectProps } from "../../components/EntityMultiSelect/EntityMultiSelect";
import { type RecordId, useResourceDefinition } from "../../shared/resources";
import { recordQuery } from "../resourceData";
import { useResourceOptions } from "../resourceOptions";

export interface ResourceMultiSelectProps
	extends Omit<EntityMultiSelectProps, "value" | "defaultValue" | "onChange" | "search" | "recents" | "resource"> {
	/** The resource to pick records of, by the name it's registered under. Its `title` field names each record, `search` says where typed text looks, and its first page is listed before anything is typed. */
	resource: string;
	/** The picked records' ids */
	value?: RecordId[];
	defaultValue?: RecordId[];
	onChange?: (value: RecordId[]) => void;
}

export type ResourceMultiSelectFactory = Factory<{
	props: ResourceMultiSelectProps;
	ref: HTMLDivElement;
}>;

const none: RecordId[] = [];

export const ResourceMultiSelect = factory<ResourceMultiSelectFactory>((_props) => {
	"use memo";

	const { resource, value, defaultValue, onChange, ...others } = useProps("ResourceMultiSelect", null, _props);
	const [ids, setIds] = useUncontrolled<RecordId[]>({ value, defaultValue, finalValue: none, onChange });
	const definition = useResourceDefinition(resource);
	const { recents, search, optionOf, keyOf } = useResourceOptions(definition);
	const loaded = useQueries({ queries: ids.map((id) => recordQuery(definition, id)) });

	const picked = ids.map((id, index) => {
		const record = loaded[index]?.data;

		return record ? optionOf(record) : { id: String(id), name: String(id) };
	});

	return (
		<EntityMultiSelect
			{...others}
			search={search}
			recents={recents}
			value={picked}
			onChange={(options) => setIds(options.map(({ id }) => ids.find((known) => String(known) === id) ?? keyOf(id)))}
		/>
	);
});

ResourceMultiSelect.displayName = "mantine-blocks/ResourceMultiSelect";
