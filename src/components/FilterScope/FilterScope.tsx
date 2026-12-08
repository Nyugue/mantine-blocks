import { useUncontrolled } from "@mantine/hooks";
import { type ReactNode, use, useMemo } from "react";
import type { FieldDefinition } from "../../core/filters";
import { useUrlFilterState } from "../../nuqs/useUrlFilterState";
import { combine, emptyState, FilterScopeContext, type FilterState } from "../../shared/filterScope";
import { findResource, useResources } from "../../shared/resources";

export type { FilterState } from "../../shared/filterScope";

export interface FilterScopeProps {
	/** The fields its filters can target @default the resource's fields */
	fields?: FieldDefinition[];
	/** The name the resource is registered under, whose fields its filters target and whose records the blocks inside load */
	resource?: string;
	/** Keeps the filters in the URL under this name, such as `issues` for `?issues=…` */
	urlKey?: string;
	/** Controlled state, in place of the URL */
	value?: FilterState;
	/** The filters it starts with. Under a `urlKey`, the URL stays empty while the filters match them. */
	defaultValue?: FilterState;
	onChange?: (state: FilterState) => void;
	children?: ReactNode;
}

const noFields: FieldDefinition[] = [];

type StatefulProps = Omit<FilterScopeProps, "urlKey">;

function StatefulFilterScope({ fields: ownFields, resource, value, defaultValue, onChange, children }: StatefulProps) {
	const [state, setState] = useUncontrolled({ value, defaultValue, finalValue: emptyState, onChange });

	const parent = use(FilterScopeContext);
	const resources = useResources();
	const definition = useMemo(
		() => (resource === undefined ? undefined : findResource(resources, resource)),
		[resources, resource],
	);
	const fields = ownFields ?? definition?.fields ?? noFields;

	const scope = useMemo(() => {
		const outer = parent ? combine(parent.outer, parent.state) : emptyState;

		return { fields, resource: definition, state, setState, parent, outer };
	}, [fields, definition, state, setState, parent]);

	return <FilterScopeContext value={scope}>{children}</FilterScopeContext>;
}

function UrlFilterScope({ urlKey, defaultValue, onChange, ...others }: StatefulProps & { urlKey: string }) {
	const state = useUrlFilterState(urlKey, defaultValue);

	return (
		<StatefulFilterScope
			{...others}
			value={state.value}
			onChange={(next) => {
				state.onChange(next);
				onChange?.(next);
			}}
		/>
	);
}

export function FilterScope({ urlKey, ...others }: FilterScopeProps) {
	return urlKey === undefined || others.value !== undefined ? (
		<StatefulFilterScope {...others} />
	) : (
		<UrlFilterScope urlKey={urlKey} {...others} />
	);
}
