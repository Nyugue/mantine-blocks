import { useQueries } from "@tanstack/react-query";
import { type ReactNode, use } from "react";
import type { PageAction } from "../components/PageHeader/PageHeader.js";
import type { RowAction } from "../components/RecordTable/RecordTable.js";
import { readPath } from "../core/path.js";
import { AccessContext } from "../shared/access.js";
import { type ResourceDefinition, useResourceDefinition } from "../shared/resources.js";
import { useNotify } from "../shared/stores.js";
import { useRefetch } from "./resourceData.js";
import { accessOf, accessQuery, type UseAccessResult } from "./useAccess.js";

const resolved = <Row, Value>(value: Value | ((record: Row) => Value), record: Row) =>
	typeof value === "function" ? (value as (record: Row) => Value)(record) : value;

function fieldOf(definition: ResourceDefinition, name: string) {
	const field = definition.fields?.find((candidate) => candidate.name === name);

	if (!field) throw new Error(`The resource ${definition.name} has no field named ${name}`);

	return field;
}

/** What the provider's `can` says of each action for each record, asked as `{ resource, action, record }` */
export function useActionAccess<Row>(definition: ResourceDefinition<Row>, names: string[], records: Row[]) {
	const can = use(AccessContext);

	const answers = useQueries({
		queries: can
			? records.flatMap((record) =>
					names.map((action) => accessQuery(can, { resource: definition.name, action, record })),
				)
			: [],
	});

	return (name: string, record: Row): UseAccessResult =>
		accessOf(can !== undefined, answers[records.indexOf(record) * names.length + names.indexOf(name)]?.data);
}

/** A resource's actions for one record, by name, in the shape both a page header and a table row take */
export function actionsOf<Row>(
	definition: ResourceDefinition<Row>,
	names: string[],
	record: Row,
	refetch: ReturnType<typeof useRefetch>,
	accessTo: (name: string, record: Row) => UseAccessResult,
	notify: ReturnType<typeof useNotify>,
): (PageAction & RowAction)[] {
	return names.flatMap((name): (PageAction & RowAction)[] => {
		const action = definition.actions?.[name];

		if (!action) throw new Error(`The resource ${definition.name} has no action named ${name}`);

		const access = accessTo(name, record);

		if (!access.allowed) return [];

		const { label, icon, tone } = action;
		const base = {
			id: `${definition.name}.${name}`,
			label,
			icon,
			tone,
			disabledReason: access.disabledReason ?? resolved<Row, ReactNode>(action.disabledReason, record),
		};

		if (action.href) return [{ ...base, href: action.href(record), target: action.target }];

		const named = (action.fields ?? []).filter((field) => typeof field === "string");

		return [
			{
				...base,
				confirm: resolved<Row, ReactNode>(action.confirm, record),
				fields: action.fields?.map((field) => (typeof field === "string" ? fieldOf(definition, field) : field)),
				schema: action.schema,
				defaultValues: {
					...Object.fromEntries(named.map((field) => [field, readPath(record, field)])),
					...resolved(action.defaultValues, record),
				},
				run: async (values) => {
					await action.run(record, values);
					await refetch([definition.name, ...(action.invalidates ?? [])]);

					const { successMessage } = action;

					if (successMessage !== undefined)
						notify({
							message: typeof successMessage === "function" ? successMessage(record, values) : successMessage,
						});
				},
			},
		];
	});
}

export interface UseResourceActionsOptions<Row> {
	/** The name the resource is registered under */
	resource: string;
	/** The record they act on. Without it, such as while it loads, there are none. */
	record: Row | undefined;
	/** Which of the resource's `actions`, in order @default all of them */
	actions?: string[];
}

/** A record's actions from its resource, for `PageHeader`'s `actions` */
export function useResourceActions<Row>({ resource, record, actions }: UseResourceActionsOptions<Row>): PageAction[] {
	const definition = useResourceDefinition<Row>(resource);
	const refetch = useRefetch();
	const notify = useNotify();
	const names = actions ?? Object.keys(definition.actions ?? {});
	const accessTo = useActionAccess(definition, names, record === undefined ? [] : [record]);

	if (record === undefined) return [];

	return actionsOf(definition, names, record, refetch, accessTo, notify);
}
