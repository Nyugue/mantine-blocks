import { useUncontrolled } from "@mantine/hooks";
import { createParser, parseAsString, useQueryStates } from "nuqs";
import { createContext, type ReactNode, use, useCallback, useMemo } from "react";
import {
	conditionOf,
	decodeFilters,
	encodeFilters,
	type FieldDefinition,
	type FilterCondition,
	type FilterNode,
	withCondition,
} from "../../core/filters";
import { ConditionSlotContext } from "../../shared/conditionSlot";

export interface FilterState {
	search: string;
	where?: FilterNode;
}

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

interface Scope {
	fields: FieldDefinition[];
	state: FilterState;
	setState: (state: FilterState) => void;
	/** What the scopes around it set, which this one adds to */
	outer: FilterState;
}

const emptyState: FilterState = { search: "" };

const FilterScopeContext = createContext<Scope | null>(null);

const filtersParser = createParser({ parse: (text) => decodeFilters(text) ?? null, serialize: encodeFilters });

function combine(outer: FilterState, inner: FilterState): FilterState {
	const where = [outer.where, inner.where].filter((node) => node !== undefined);

	return {
		search: [outer.search, inner.search].filter(Boolean).join(" "),
		where: where.length > 1 ? { and: where } : where[0],
	};
}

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
		() => ({ search: search ?? defaultValue.search, where: where ?? defaultValue.where }),
		[search, where, defaultValue],
	);

	const setState = useMemo(
		() => (next: FilterState) => {
			setParams({ where: next.where ?? null, search: next.search || null });
			onChange?.(next);
		},
		[setParams, onChange],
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

export function useFilterScope() {
	return use(FilterScopeContext);
}

export function useFieldCondition(field: string) {
	const scope = use(FilterScopeContext);
	const slot = use(ConditionSlotContext);

	const setCondition = useCallback(
		(condition: FilterCondition | undefined) =>
			scope?.setState({ ...scope.state, where: withCondition(scope.state.where, field, condition) }),
		[scope, field],
	);

	if (slot) return [slot.condition, slot.setCondition] as const;

	return [scope ? conditionOf(scope.state.where, field) : undefined, setCondition] as const;
}

function rename(node: FilterNode, map: Record<string, string>, ignored: Set<string>): FilterNode | undefined {
	if ("field" in node) {
		const field = map[node.field];

		if (field) return { ...node, field };

		ignored.add(node.field);

		return undefined;
	}

	const children = "and" in node ? node.and : node.or;
	const renamed = children.map((child) => rename(child, map, ignored));
	const kept = renamed.filter((child) => child !== undefined);

	if ("or" in node) return kept.length === children.length ? { or: kept } : undefined;

	return kept.length > 0 ? { and: kept } : undefined;
}

export function useFilters({ map }: { map?: Record<string, string> } = {}) {
	const scope = use(FilterScopeContext);

	return useMemo(() => {
		const { search, where } = scope ? combine(scope.outer, scope.state) : emptyState;

		if (!map || !where) return { search, where, ignored: [] as string[] };

		const ignored = new Set<string>();

		return { search, where: rename(where, map, ignored), ignored: [...ignored] };
	}, [scope, map]);
}
