import { createContext, use, useCallback, useMemo } from "react";
import {
	conditionOf,
	encodeFilters,
	type FieldDefinition,
	type FilterCondition,
	type FilterGroup,
	type FilterNode,
	withCondition,
} from "../core/filters";

export interface FilterState {
	search: string;
	where?: FilterNode;
}

export interface Scope {
	fields: FieldDefinition[];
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

export type FieldMap = Record<string, string | null>;

export function mapFields(where: FilterNode | undefined, map: FieldMap | undefined): FilterNode | undefined {
	if (!where || !map) return where;

	if ("and" in where || "or" in where) {
		const children = ("and" in where ? where.and : where.or).flatMap((child) => mapFields(child, map) ?? []);

		if (children.length === 0) return undefined;

		return ("and" in where ? { and: children } : { or: children }) satisfies FilterGroup;
	}

	const field = map[where.field];

	if (field === null) return undefined;

	return field === undefined ? where : { ...where, field };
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
