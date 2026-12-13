import type { FieldDefinition } from "mantine-blocks";
import {
	type RaRecord,
	useDataProvider,
	useNotify,
	useRefresh,
	useTranslate,
	useTranslateLabel,
	useUpdate,
	useUpdateMany,
} from "ra-core";
import { definedField, type ResourceAction, type ResourceDefinition } from "./defineResource";
import { valueAt } from "./record";

export type ResourceCommand = Exclude<ResourceAction, { href: unknown }>;

export const isCommand = (action: ResourceAction): action is ResourceCommand => action.href === undefined;

export function useActionFields(definition: ResourceDefinition) {
	const translateLabel = useTranslateLabel();

	return (action: ResourceCommand): FieldDefinition[] | undefined =>
		action.fields?.map((field) => {
			const asked = typeof field === "string" ? definedField(definition, field, "Admin") : field;

			return {
				...asked,
				label: String(translateLabel({ label: asked.label, source: asked.name, resource: definition.name })),
			};
		});
}

export const startValues = (action: ResourceCommand, record: RaRecord) => ({
	...Object.fromEntries(
		action.fields?.filter((field) => typeof field === "string").map((name) => [name, valueAt(record, name)]) ?? [],
	),
	...(typeof action.defaultValues === "function" ? action.defaultValues(record) : action.defaultValues),
});

export function useRunAction(definition: ResourceDefinition) {
	const dataProvider = useDataProvider();
	const [update] = useUpdate();
	const [updateMany] = useUpdateMany();
	const notify = useNotify();
	const refresh = useRefresh();
	const translate = useTranslate();

	return async (action: ResourceCommand, records: RaRecord[], values: Record<string, unknown>) => {
		const smart_count = records.length;
		const done = (undoable: boolean) =>
			notify(action.successMessage ?? `resources.${definition.name}.notifications.updated`, {
				type: "info",
				messageArgs: action.successMessage
					? { smart_count }
					: { smart_count, _: translate("ra.notification.updated", { smart_count }) },
				undoable,
			});
		const undoably = {
			mutationMode: "undoable",
			onSuccess: () => done(true),
			onError: (error: unknown) =>
				notify(
					typeof error === "string" ? error : (error as Error | undefined)?.message || "ra.notification.http_error",
					{ type: "error" },
				),
		} as const;
		const save = (record: RaRecord, options: Parameters<typeof update>[2]) =>
			update(
				definition.name,
				{
					id: record.id,
					data: typeof action.update === "function" ? action.update(record, values) : action.update,
					previousData: record,
				},
				options,
			);
		const [only] = records;

		if (action.run) {
			for (const record of records) await action.run(record, { dataProvider, values });
			refresh();
			if (action.successMessage) done(false);
		} else if (only && records.length === 1) {
			await save(only, undoably);
		} else if (typeof action.update === "function") {
			for (const record of records) await save(record, { mutationMode: "pessimistic", returnPromise: true });
			done(false);
		} else {
			await updateMany(definition.name, { ids: records.map(({ id }) => id), data: action.update }, undoably);
		}
	};
}
