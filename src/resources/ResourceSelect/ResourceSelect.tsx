import { type Factory, factory, useProps } from "@mantine/core";
import { EntitySelect, type EntitySelectProps } from "../../components/EntitySelect/EntitySelect";
import type { RecordId } from "../../shared/resources";
import { useResourceSelect } from "../useResourceSelect";

export interface ResourceSelectProps
	extends Omit<EntitySelectProps, "value" | "defaultValue" | "onChange" | "search" | "recents" | "resource"> {
	/** The resource to pick a record of, by the name it's registered under. Its `title` field names each record, `search` says where typed text looks, and its first page is listed before anything is typed. */
	resource: string;
	/** The picked record's id */
	value?: RecordId | null;
	defaultValue?: RecordId | null;
	onChange?: (value: RecordId | null) => void;
}

export type ResourceSelectFactory = Factory<{
	props: ResourceSelectProps;
	ref: HTMLInputElement;
}>;

export const ResourceSelect = factory<ResourceSelectFactory>((_props) => {
	"use memo";

	const { resource, value, defaultValue, onChange, ...others } = useProps("ResourceSelect", null, _props);
	const select = useResourceSelect({ resource, value, defaultValue, onChange });

	return <EntitySelect {...others} {...select.props} />;
});

ResourceSelect.displayName = "mantine-blocks/ResourceSelect";
