import { useUncontrolled } from "@mantine/hooks";
import { type ReactNode, use, useMemo } from "react";
import type { FieldDefinition } from "../../core/filters";
import { combine, emptyState, FilterScopeContext, type FilterState, renameFilters } from "../../shared/filterScope";
import { findResource, useResources } from "../../shared/resources";

export type { FilterState } from "../../shared/filterScope";

export interface FilterScopeProps {
	/** The fields its filters can target @default the resource's fields */
	fields?: FieldDefinition[];
	/** The name the resource is registered under, whose fields its filters target and whose records the blocks inside load */
	resource?: string;
	/** Translates the conditions of the scopes around it into its own fields, such as `{ period: "paidAt" }`. Conditions on fields it leaves out don't apply. */
	map?: Record<string, string>;
	/** Controlled state, such as `useUrlFilterState()` to keep it in the URL */
	value?: FilterState;
	defaultValue?: FilterState;
	onChange?: (state: FilterState) => void;
	children?: ReactNode;
}

const noFields: FieldDefinition[] = [];

export function FilterScope({
	fields: ownFields,
	resource,
	map,
	value,
	defaultValue,
	onChange,
	children,
}: FilterScopeProps) {
	const [state, setState] = useUncontrolled({ value, defaultValue, finalValue: emptyState, onChange });

	const parent = use(FilterScopeContext);
	const resources = useResources();
	const definition = useMemo(
		() => (resource === undefined ? undefined : findResource(resources, resource)),
		[resources, resource],
	);
	const fields = ownFields ?? definition?.fields ?? noFields;

	const scope = useMemo(() => {
		const inherited = parent ? combine(parent.outer, parent.state) : emptyState;
		const translated = map ? renameFilters(inherited.where, map) : { where: inherited.where, ignored: [] };

		return {
			fields,
			resource: definition,
			map,
			state,
			setState,
			parent,
			outer: { search: inherited.search, where: translated.where },
			ignored: translated.ignored,
		};
	}, [fields, definition, map, state, setState, parent]);

	return <FilterScopeContext value={scope}>{children}</FilterScopeContext>;
}
