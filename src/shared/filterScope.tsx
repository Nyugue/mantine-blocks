import { createContext, use, useCallback, useMemo } from "react";
import {
	conditionOf,
	encodeFilters,
	type FieldDefinition,
	type FilterCondition,
	type FilterNode,
	withCondition,
} from "../core/filters";
import type { ResourceDefinition } from "./resources";

export interface FilterState {
	search: string;
	where?: FilterNode;
}

export interface Scope {
	fields: FieldDefinition[];
	/** The resource its fields come from, which the blocks inside load */
	resource?: ResourceDefinition;
	state: FilterState;
	setState: (state: FilterState) => void;
	parent: Scope | null;
	/** What the scopes around it set, which this one adds to */
	outer: FilterState;
}

interface ConditionSlot {
	condition: FilterCondition;
	setCondition: (condition: FilterCondition | undefined) => void;
}

export const emptyState: FilterState = { search: "" };

export const FilterScopeContext = createContext<Scope | null>(null);

export const ConditionSlotContext = createContext<ConditionSlot | null>(null);

export function combine(outer: FilterState, inner: FilterState): FilterState {
	const where = [outer.where, inner.where].filter((node) => node !== undefined);

	return {
		search: [outer.search, inner.search].filter(Boolean).join(" "),
		where: where.length > 1 ? { and: where } : where[0],
	};
}

export const sameWhere = (first: FilterNode | undefined, second: FilterNode | undefined) =>
	encodeFilters(first) === encodeFilters(second);

export const sameState = (first: FilterState, second: FilterState) =>
	first.search === second.search && sameWhere(first.where, second.where);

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

export function useFilters() {
	const scope = use(FilterScopeContext);

	return useMemo(() => (scope ? combine(scope.outer, scope.state) : emptyState), [scope]);
}
