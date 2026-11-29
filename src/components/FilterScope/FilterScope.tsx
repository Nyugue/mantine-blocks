import { useUncontrolled } from "@mantine/hooks";
import { createParser, parseAsString, useQueryStates } from "nuqs";
import { type ReactNode, use, useMemo } from "react";
import { decodeFilters, encodeFilters, type FieldDefinition, type FilterNode } from "../../core/filters";
import { combine, emptyState, FilterScopeContext, type FilterState, type Scope } from "../../shared/filterScope";

export type { FilterState } from "../../shared/filterScope";

export interface FilterScopeProps {
	/** The fields its filters can target */
	fields: FieldDefinition[];
	value?: FilterState;
	defaultValue?: FilterState;
	onChange?: (state: FilterState) => void;
	/** Keeps the state in the URL under this key, through nuqs, in place of `value` */
	urlKey?: string;
	children?: ReactNode;
}

const cleared: FilterNode = { and: [] };

const isCleared = (node: FilterNode) => "and" in node && node.and.length === 0;

const filtersParser = createParser({ parse: (text) => decodeFilters(text) ?? null, serialize: encodeFilters });

function ScopeProvider({ fields, state, setState, children }: Omit<Scope, "outer"> & { children?: ReactNode }) {
	const parent = use(FilterScopeContext);

	const scope = useMemo(
		() => ({ fields, state, setState, outer: parent ? combine(parent.outer, parent.state) : emptyState }),
		[fields, state, setState, parent],
	);

	return <FilterScopeContext value={scope}>{children}</FilterScopeContext>;
}

function LocalScope({ fields, value, defaultValue, onChange, children }: FilterScopeProps) {
	const [state, setState] = useUncontrolled({ value, defaultValue, finalValue: emptyState, onChange });

	return (
		<ScopeProvider fields={fields} state={state} setState={setState}>
			{children}
		</ScopeProvider>
	);
}

function UrlScope({
	fields,
	defaultValue = emptyState,
	onChange,
	urlKey,
	children,
}: FilterScopeProps & { urlKey: string }) {
	const [{ where, search }, setParams] = useQueryStates(
		{ where: filtersParser, search: parseAsString },
		{ history: "replace", urlKeys: { where: urlKey, search: `${urlKey}.search` } },
	);

	const state = useMemo(
		() => ({
			search: search ?? defaultValue.search,
			where: where === null ? defaultValue.where : isCleared(where) ? undefined : where,
		}),
		[search, where, defaultValue],
	);

	const setState = useMemo(
		() => (next: FilterState) => {
			setParams({
				where: next.where ?? (defaultValue.where ? cleared : null),
				search: next.search || (defaultValue.search ? "" : null),
			});
			onChange?.(next);
		},
		[setParams, onChange, defaultValue],
	);

	return (
		<ScopeProvider fields={fields} state={state} setState={setState}>
			{children}
		</ScopeProvider>
	);
}

export function FilterScope({ urlKey, ...props }: FilterScopeProps) {
	return urlKey ? <UrlScope urlKey={urlKey} {...props} /> : <LocalScope {...props} />;
}
