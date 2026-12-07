import { useQueries } from "@tanstack/react-query";
import { Fragment } from "react";
import { RelationFilter, type RelationFilterProps } from "../components/RelationFilter/RelationFilter.js";
import type { FieldDefinition } from "../core/filters.js";
import { emptyValue } from "../core/format.js";
import {
	blank,
	type FieldDisplayProps,
	type FieldInputProps,
	OptionDisplay,
	PlainRelationFilter,
	PlainRelationInput,
} from "../shared/fieldTypes.js";
import { useFieldCondition } from "../shared/filterScope.js";
import { type RecordId, useResourceDefinition } from "../shared/resources.js";
import { ResourceLink } from "./ResourceLink/ResourceLink.js";
import { ResourceSelect } from "./ResourceSelect/ResourceSelect.js";
import { recordQuery } from "./resourceData.js";
import { useResourceOptions } from "./resourceOptions.js";

type FilterProps = Omit<RelationFilterProps, "options"> & Pick<FieldDefinition, "options" | "resource">;

/** Picks a record of the field's `resource`, or one of its `options` */
export function RelationFieldInput(props: FieldInputProps) {
	const { resource } = props.field;

	const { label, "aria-label": ariaLabel, value, onChange, error, required } = props;

	if (resource === undefined) return <PlainRelationInput {...props} />;

	return (
		<ResourceSelect
			resource={resource}
			label={label}
			aria-label={ariaLabel}
			error={error}
			withAsterisk={required}
			value={blank(value) ? null : (value as RecordId)}
			onChange={onChange}
		/>
	);
}

export function RelationFieldDisplay(props: FieldDisplayProps) {
	const { value, field } = props;
	const ids = (Array.isArray(value) ? value : [value]).filter((item) => !blank(item)).map(String);

	if (field.resource === undefined) return <OptionDisplay {...props} />;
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
	const definition = useResourceDefinition(resource);
	const { recents, search, optionOf } = useResourceOptions(definition);
	const loaded = useQueries({ queries: ids.map((id) => recordQuery(definition, id)) });

	const picked = loaded.flatMap(({ data }) => (data ? [optionOf(data)] : []));
	const options = [...picked, ...recents.filter((option) => !ids.includes(option.id))];

	return <RelationFilter field={field} {...others} search={search} options={options} />;
}

export function RelationFieldFilter({ resource, ...props }: FilterProps) {
	if (resource === undefined) return <PlainRelationFilter {...props} />;

	const { options: _, ...others } = props;

	return <ResourceFilter resource={resource} {...others} />;
}
