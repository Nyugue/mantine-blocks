import type { FieldDefinition } from "mantine-blocks";
import {
	type MutationMode,
	type RaRecord,
	type RedirectionSideEffect,
	useDataProvider,
	useGetRecordRepresentation,
	useGetResourceLabel,
	useNotify,
	useRedirect,
	useRefresh,
	useTranslate,
	useTranslateLabel,
	useUpdate,
	useUpdateMany,
} from "ra-core";
import { useCallback } from "react";
import { definedField, type ResourceAction, type ResourceDefinition, useResourceName } from "./defineResource";
import { representationText, valueAt } from "./record";

export type ResourceCommand = Exclude<ResourceAction, { href: unknown }>;

export const isCommand = (action: ResourceAction): action is ResourceCommand => action.href === undefined;

export function useActionFields(definition: ResourceDefinition) {
	const translateLabel = useTranslateLabel();

	return (action: Pick<ResourceCommand, "fields">): FieldDefinition[] | undefined =>
		action.fields?.map((field) => {
			const asked = typeof field === "string" ? definedField(definition, field, "Admin") : field;

			return {
				...asked,
				label: String(translateLabel({ label: asked.label, source: asked.name, resource: definition.name })),
			};
		});
}

const startValues = (action: ResourceCommand, record: RaRecord) => ({
	...Object.fromEntries(
		action.fields?.filter((field) => typeof field === "string").map((name) => [name, valueAt(record, name)]) ?? [],
	),
	...(typeof action.defaultValues === "function" ? action.defaultValues(record) : action.defaultValues),
});

const doneMessages = {
	created: "Created %{name} %{recordRepresentation} |||| Created %{smart_count} %{name}",
	updated: "Updated %{name} %{recordRepresentation} |||| Updated %{smart_count} %{name}",
	deleted: "Deleted %{name} %{recordRepresentation} |||| Deleted %{smart_count} %{name}",
};

export function useNotifyDone(resource: string) {
	const notify = useNotify();
	const translate = useTranslate();
	const resourceName = useResourceName();
	const getRecordRepresentation = useGetRecordRepresentation(resource);

	return useCallback(
		(event: keyof typeof doneMessages, records: RaRecord[], message?: string) => {
			const [only] = records;
			const representation = only && getRecordRepresentation(only);
			const args = {
				smart_count: records.length,
				name: resourceName(resource, records.length),
				recordRepresentation: representationText(representation, `#${only?.id}`),
			};

			notify(message ?? `resources.${resource}.notifications.${event}`, {
				type: "info",
				messageArgs: message
					? args
					: { ...args, _: translate(`mantine-admin-kit.notification.${event}`, { ...args, _: doneMessages[event] }) },
				undoable: true,
			});
		},
		[notify, translate, resourceName, getRecordRepresentation, resource],
	);
}

export function useSaved(
	resource: string,
	event: "created" | "updated",
	redirect: RedirectionSideEffect,
	mutationMode: MutationMode | undefined,
) {
	const notifyDone = useNotifyDone(resource);
	const redirectTo = useRedirect();

	return (data: RaRecord) => {
		if (mutationMode === "undoable") {
			notifyDone(event, [data]);
		}

		redirectTo(redirect, resource, data.id, data);
	};
}

function useRunAction(definition: ResourceDefinition) {
	const dataProvider = useDataProvider();
	const [update] = useUpdate();
	const [updateMany] = useUpdateMany();
	const notify = useNotify();
	const refresh = useRefresh();

	return async (action: ResourceCommand, records: RaRecord[], values: Record<string, unknown>, confirmed: boolean) => {
		const optimistically = {
			mutationMode: "optimistic",
			onError: (error: unknown) =>
				notify(
					typeof error === "string" ? error : (error as Error | undefined)?.message || "ra.notification.http_error",
					{ type: "error" },
				),
		} as const;

		const now = { mutationMode: "pessimistic", returnPromise: true } as const;
		const options = confirmed ? now : optimistically;

		const save = (record: RaRecord) =>
			update(
				definition.name,
				{
					id: record.id,
					data: typeof action.update === "function" ? action.update(record, values) : action.update,
					previousData: record,
				},
				options,
			);

		if (action.run) {
			for (const record of records) {
				await action.run(record, { dataProvider, values });
			}

			refresh();
		} else if (records.length === 1 || typeof action.update === "function") {
			for (const record of records) {
				await save(record);
			}
		} else {
			await updateMany(definition.name, { ids: records.map(({ id }) => id), data: action.update }, options);
		}

		if (action.successMessage) {
			notify(action.successMessage, { type: "info", messageArgs: { smart_count: records.length } });
		}
	};
}

const agreed = ([first = {}, ...others]: Record<string, unknown>[]) =>
	Object.fromEntries(
		Object.entries(first).filter(([key, value]) => {
			const json = JSON.stringify(value);

			return others.every((other) => JSON.stringify(other[key]) === json);
		}),
	);

export function useActionForm(definition: ResourceDefinition) {
	const actionFields = useActionFields(definition);
	const runAction = useRunAction(definition);
	const translate = useTranslate();
	const getResourceLabel = useGetResourceLabel();

	return useCallback(
		(action: ResourceCommand, records: RaRecord[]) => {
			const confirms = records.map((record) =>
				typeof action.confirm === "function" ? action.confirm(record) : action.confirm,
			);
			const fields = actionFields(action);
			const confirm =
				new Set(confirms).size > 1
					? translate("ra.message.bulk_update_content", {
							name: getResourceLabel(definition.name, 1),
							smart_count: records.length,
						})
					: confirms[0];

			return {
				confirm,
				cancelLabel: action.cancelLabel,
				fields,
				defaultValues: fields && agreed(records.map((record) => startValues(action, record))),
				run: (values: Record<string, unknown>) => runAction(action, records, values, confirm !== undefined),
			};
		},
		[actionFields, runAction, translate, getResourceLabel, definition.name],
	);
}
