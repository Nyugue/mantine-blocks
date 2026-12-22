import {
	type DateRange,
	type FieldDefinition,
	type FilterCondition,
	type FilterOperator,
	type SavedView,
	type Stage,
	useFieldTypes,
	useStatusColor,
} from "mantine-blocks";
import { type SortPayload, useGetIdentity, useTranslate } from "ra-core";
import type { BuiltInView, ResourceDefinition } from "./defineResource";

interface Recipe {
	/** All of them, or no view when one is missing */
	conditions: (FilterCondition | undefined)[];
	/** A date to sort by, when the backend can */
	sortBy?: { field: FieldDefinition | undefined; direction: "asc" | "desc" };
}

type Takes = (field: FieldDefinition, operator: FilterOperator) => boolean;

const everyView: BuiltInView[] = ["open", "mine", "attention", "overdue", "done", "new", "stale"];

const labels: Record<BuiltInView, string> = {
	open: "Open",
	mine: "Mine",
	attention: "Needs attention",
	overdue: "Overdue",
	done: "Done recently",
	new: "New",
	stale: "Stale",
};

const lastWeek: DateRange = { last: 7, unit: "day" };

function anyOf(field: FieldDefinition | undefined, values: (string | number)[], takes: Takes) {
	if (!field || values.length === 0 || !takes(field, "isAnyOf")) {
		return undefined;
	}

	return { field: field.name, operator: "isAnyOf", value: values } satisfies FilterCondition;
}

function within(field: FieldDefinition | undefined, range: DateRange, takes: Takes) {
	if (!field || !takes(field, "within")) {
		return undefined;
	}

	return { field: field.name, operator: "within", value: range } satisfies FilterCondition;
}

function isMe(field: FieldDefinition | undefined, id: string | number | undefined, takes: Takes) {
	if (!field || id === undefined) {
		return undefined;
	}

	if (takes(field, "isAnyOf")) {
		return { field: field.name, operator: "isAnyOf", value: [id] } satisfies FilterCondition;
	}

	return takes(field, "is") ? ({ field: field.name, operator: "is", value: id } satisfies FilterCondition) : undefined;
}

/** The views a resource's list offers after All, from the stages and colours of its status, the user, and its dates */
export function useViewPresets(
	definition: ResourceDefinition | undefined,
	defaults: { sort: SortPayload; perPage: number },
): SavedView[] {
	const translate = useTranslate();
	const fieldType = useFieldTypes();
	const { data: identity } = useGetIdentity();
	const filterable = (name: string | undefined) =>
		definition?.fields.find((field) => field.name === name && field.filterable);
	const status = filterable(definition?.status);
	const colorOf = useStatusColor(
		status?.statusNamespace,
		Object.fromEntries(status?.options?.map((option) => [String(option.value), option.color]) ?? []),
	);

	if (!definition || definition.views === false) {
		return [];
	}

	const takes: Takes = (field, operator) => fieldType(field.type)?.operators.includes(operator) ?? false;
	const options = status?.options ?? [];
	const valuesIn = (...stages: Stage[]) =>
		options.filter((option) => option.stage && stages.includes(option.stage)).map(({ value }) => value);
	const open = anyOf(status, valuesIn("todo", "started"), takes);
	const owner = isMe(filterable(definition.owner), identity?.id, takes);
	const updated = filterable(definition.updated);
	const due = filterable(definition.due);
	const created = filterable(definition.created);
	// Updated stands in for closed, though it also catches a record done long ago and edited since
	const finished = filterable(definition.closed) ?? updated;
	const alarming = options.filter(({ value }) => ["warning", "danger"].includes(colorOf(value) ?? ""));

	const recipes: Record<BuiltInView, Recipe> = {
		open: { conditions: [open] },
		// Without stages, Mine is every record of the user's
		mine: { conditions: open ? [owner, open] : [owner] },
		attention: {
			conditions: [
				anyOf(
					status,
					alarming.map(({ value }) => value),
					takes,
				),
			],
		},
		overdue: {
			conditions: [within(due, { before: { current: "day" } }, takes), open],
			sortBy: { field: due, direction: "asc" },
		},
		done: {
			conditions: [anyOf(status, valuesIn("done"), takes), within(finished, lastWeek, takes)],
			sortBy: { field: finished, direction: "desc" },
		},
		new: { conditions: [within(created, lastWeek, takes)], sortBy: { field: created, direction: "desc" } },
		stale: {
			conditions: [within(updated, { before: { last: 30, unit: "day" } }, takes), open],
			sortBy: { field: updated, direction: "asc" },
		},
	};

	const defaultSort = {
		field: defaults.sort.field,
		direction: defaults.sort.order === "DESC" ? "desc" : "asc",
	} as const;
	const position = (condition: FilterCondition) => definition.fields.findIndex(({ name }) => name === condition.field);

	const views = (definition.views ?? everyView).flatMap((name): SavedView[] => {
		const { conditions, sortBy } = recipes[name];

		if (conditions.some((condition) => condition === undefined)) {
			return [];
		}

		// In the order the list reads its filters back, so an open view doesn't show as changed
		const where = (conditions as FilterCondition[]).toSorted((first, second) => position(first) - position(second));
		const sort = sortBy?.field?.sortable ? { field: sortBy.field.name, direction: sortBy.direction } : defaultSort;

		return [
			{
				id: name,
				name: translate(`mantine-admin-kit.views.${name}`, { _: labels[name] }),
				state: { search: "", where: where.length > 1 ? { and: where } : where[0], sort, pageSize: defaults.perPage },
			},
		];
	});

	// A view that filters as an earlier one does, such as Needs attention beside Open on pending reviews, adds nothing
	const filtersOf = (view: SavedView) => JSON.stringify(view.state.where);

	return views.filter((view, index) => views.findIndex((other) => filtersOf(other) === filtersOf(view)) === index);
}
