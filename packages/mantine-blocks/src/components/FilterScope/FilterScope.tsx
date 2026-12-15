import { useUncontrolled } from "@mantine/hooks";
import { type ReactNode, use, useMemo } from "react";
import type { FieldDefinition } from "../../core/filters";
import { useUrlFilterState } from "../../hooks/useUrlFilterState";
import { combine, emptyState, FilterScopeContext, type FilterState } from "../../shared/filterScope";

export type { FilterState } from "../../shared/filterScope";

export interface FilterScopeProps {
	/** The fields its filters can target */
	fields?: FieldDefinition[];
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

function StatefulFilterScope({ fields = noFields, value, defaultValue, onChange, children }: StatefulProps) {
	const [state, setState] = useUncontrolled({ value, defaultValue, finalValue: emptyState, onChange });

	const parent = use(FilterScopeContext);

	const scope = useMemo(() => {
		const outer = parent ? combine(parent.outer, parent.state) : emptyState;

		return { fields, state, setState, parent, outer };
	}, [fields, state, setState, parent]);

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
