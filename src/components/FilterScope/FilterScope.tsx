import { useUncontrolled } from "@mantine/hooks";
import { type ReactNode, use, useMemo } from "react";
import type { FieldDefinition } from "../../core/filters";
import { combine, emptyState, FilterScopeContext, type FilterState } from "../../shared/filterScope";

export type { FilterState } from "../../shared/filterScope";

export interface FilterScopeProps {
	/** The fields its filters can target */
	fields: FieldDefinition[];
	/** Controlled state, such as `useUrlFilterState()` from `mantine-blocks/nuqs` to keep it in the URL */
	value?: FilterState;
	defaultValue?: FilterState;
	onChange?: (state: FilterState) => void;
	children?: ReactNode;
}

export function FilterScope({ fields, value, defaultValue, onChange, children }: FilterScopeProps) {
	const [state, setState] = useUncontrolled({ value, defaultValue, finalValue: emptyState, onChange });

	const parent = use(FilterScopeContext);

	const scope = useMemo(
		() => ({ fields, state, setState, parent, outer: parent ? combine(parent.outer, parent.state) : emptyState }),
		[fields, state, setState, parent],
	);

	return <FilterScopeContext value={scope}>{children}</FilterScopeContext>;
}
