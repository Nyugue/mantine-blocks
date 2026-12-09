import { type Factory, genericFactory, useProps } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import type { ReactNode, Ref } from "react";
import { AsyncState } from "../../components/AsyncState/AsyncState";
import { SchemaForm, type SchemaFormProps, type StandardSchema } from "../../components/SchemaForm/SchemaForm";
import type { FieldDefinition } from "../../core/filters";
import { type RecordId, useResourceDefinition } from "../../shared/resources";
import { useNotify } from "../../shared/stores";
import { recordQuery, useRefetch } from "../resourceData";

export interface ResourceFormProps<S extends StandardSchema = never>
	extends Omit<SchemaFormProps<S>, "defaultValues" | "onSubmit" | "action" | "id" | "fields" | "resource"> {
	/** The name the resource is registered under. It saves through its `data.create` and `data.update`. */
	resource: string;
	/** The record to edit, loaded through `data.get`. Without it, the form creates a record. */
	id?: RecordId;
	/** @default the resource's `fields` */
	fields?: FieldDefinition[];
	/** A new record's starting values */
	defaultValues?: Record<string, unknown>;
	/** Runs with the saved record, such as to open its page */
	// biome-ignore lint/suspicious/noExplicitAny: a record of any resource
	onSaved?: (record: any) => void;
	/** Shown in a toast once the record is saved */
	savedMessage?: string;
	/** When the record to edit doesn't load @default "This didn't load" */
	errorTitle?: ReactNode;
	/** @default "Retry" */
	retryLabel?: string;
}

export type ResourceFormFactory = Factory<{
	props: ResourceFormProps;
	ref: HTMLFormElement;
	signature: <S extends StandardSchema = never>(
		props: ResourceFormProps<S> & { ref?: Ref<HTMLFormElement> },
	) => React.JSX.Element;
}>;

const noFields: FieldDefinition[] = [];

export const ResourceForm = genericFactory<ResourceFormFactory>(
	<S extends StandardSchema>(_props: ResourceFormProps<S>) => {
		"use memo";

		const { resource, id, fields, defaultValues, onSaved, savedMessage, errorTitle, retryLabel, ...others } = useProps(
			"ResourceForm",
			null,
			_props,
		);
		const definition = useResourceDefinition(resource);
		const refetch = useRefetch();
		const notify = useNotify();
		const editing = id !== undefined;
		const query = useQuery({ ...recordQuery(definition, id ?? ""), enabled: editing });

		const submit = async (values: unknown) => {
			const { name, data, params } = definition;
			const save = editing ? data?.update : data?.create;

			if (!save) throw new Error(`The resource ${name} needs data.${editing ? "update" : "create"} to save a record`);

			const record = editing
				? await data?.update?.(id, values as object, { params })
				: await data?.create?.(values as object, { params });

			await refetch([name]);
			if (savedMessage !== undefined) notify({ message: savedMessage });
			onSaved?.(record);
		};

		if (editing && !query.data)
			return (
				<AsyncState
					loading={!query.error}
					error={query.error}
					onRetry={() => void query.refetch()}
					errorTitle={errorTitle}
					retryLabel={retryLabel}
				/>
			);

		return (
			<SchemaForm
				{...others}
				fields={fields ?? definition.fields ?? noFields}
				action={editing ? "edit" : "create"}
				defaultValues={editing ? query.data : defaultValues}
				onSubmit={submit}
			/>
		);
	},
);

ResourceForm.displayName = "mantine-blocks/ResourceForm";
