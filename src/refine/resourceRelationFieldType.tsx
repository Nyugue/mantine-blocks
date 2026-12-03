import { type BaseKey, useMany } from "@refinedev/core";
import { type ComponentType, Fragment } from "react";
import { EntitySelect } from "../components/EntitySelect/EntitySelect.js";
import { RelationFilter, type RelationFilterProps } from "../components/RelationFilter/RelationFilter.js";
import { ResourceLink } from "../components/ResourceLink/ResourceLink.js";
import type { FieldDefinition } from "../core/filters.js";
import { emptyValue } from "../core/format.js";
import {
	blank,
	builtInFieldTypes,
	type FieldDisplayProps,
	type FieldInputProps,
	type FieldTypeDefinition,
} from "../shared/fieldTypes.js";
import { useFieldCondition } from "../shared/filterScope.js";
import { useResourceOptions } from "./resourceOptions.js";
import { useResourceSelect } from "./useResourceSelect.js";

const relation = builtInFieldTypes.relation as Required<Pick<FieldTypeDefinition, "filter" | "display" | "input">> &
	FieldTypeDefinition;

type FilterProps = Omit<RelationFilterProps, "options"> & Pick<FieldDefinition, "options" | "resource">;

function ResourceInput({ resource, value, onChange, ...others }: FieldInputProps & { resource: string }) {
	const select = useResourceSelect({ resource, value: blank(value) ? null : (value as BaseKey), onChange });

	return <EntitySelect {...others} {...select.props} />;
}

function RelationInput(props: FieldInputProps) {
	const { resource } = props.field;
	const Input = relation.input;

	return resource === undefined ? <Input {...props} /> : <ResourceInput resource={resource} {...props} />;
}

function RelationDisplay(props: FieldDisplayProps) {
	const { value, field } = props;
	const Display = relation.display;
	const ids = (Array.isArray(value) ? value : [value]).filter((item) => !blank(item)).map(String);

	if (field.resource === undefined) return <Display {...props} />;
	if (ids.length === 0) return emptyValue;

	return ids.map((id, index) => (
		<Fragment key={id}>
			{index > 0 && ", "}
			<ResourceLink resource={field.resource} id={id} />
		</Fragment>
	));
}

function ResourceFilter({ resource, field, ...others }: Omit<FilterProps, "options"> & { resource: string }) {
	const [condition] = useFieldCondition(field);
	const ids = Array.isArray(condition?.value) ? (condition.value as string[]) : [];
	const { recents, search, optionOf } = useResourceOptions(resource);
	const { result } = useMany({ resource, ids, queryOptions: { enabled: ids.length > 0 } });

	const picked = result.data.map(optionOf);
	const options = [...picked, ...recents.filter((option) => !ids.includes(option.id))];

	return <RelationFilter field={field} {...others} search={search} options={options} />;
}

function RelationFieldFilter({ resource, ...props }: FilterProps) {
	const Filter: ComponentType<Omit<FilterProps, "resource">> = relation.filter;

	if (resource === undefined) return <Filter {...props} />;

	const { options: _, ...others } = props;

	return <ResourceFilter resource={resource} {...others} />;
}

export const resourceRelationFieldType: FieldTypeDefinition = {
	...relation,
	filter: RelationFieldFilter,
	display: RelationDisplay,
	input: RelationInput,
};
