import { type Factory, genericFactory, useProps } from "@mantine/core";
import { type BaseKey, type HttpError, useForm, useResourceParams } from "@refinedev/core";
import type { ReactNode, Ref } from "react";
import { AsyncState } from "../../components/AsyncState/AsyncState";
import {
	SchemaForm as BaseSchemaForm,
	type SchemaFormProps as BaseSchemaFormProps,
	type StandardSchema,
} from "../../components/SchemaForm/SchemaForm";

export interface SchemaFormProps<S extends StandardSchema = StandardSchema>
	extends Omit<BaseSchemaFormProps<S>, "defaultValues" | "onSubmit" | "action" | "id"> {
	/** The Refine resource @default the route's */
	resource?: string;
	/** The record to edit. Without it, the route's record on an edit route, or else a new record. */
	id?: BaseKey;
	/** A new record's starting values */
	defaultValues?: Record<string, unknown>;
}

export type SchemaFormFactory = Factory<{
	props: SchemaFormProps;
	ref: HTMLFormElement;
	signature: <S extends StandardSchema>(
		props: SchemaFormProps<S> & { ref?: Ref<HTMLFormElement> },
	) => React.JSX.Element;
}>;

const messageOf = (error: NonNullable<HttpError["errors"]>[string]): ReactNode =>
	Array.isArray(error) ? error.join(" ") : typeof error === "object" ? error.message : error;

export const SchemaForm = genericFactory<SchemaFormFactory>(<S extends StandardSchema>(_props: SchemaFormProps<S>) => {
	"use memo";

	const { resource, id, defaultValues, ...others } = useProps("SchemaForm", null, _props);
	const action = id === undefined ? undefined : "edit";
	const { formAction } = useResourceParams({ resource, id, action });
	const { query, onFinish } = useForm({ resource, id, action });

	const editing = formAction === "edit";
	const record = query?.data?.data;

	const submit = async (values: unknown) => {
		try {
			await onFinish(values as object);
		} catch (error) {
			const { message, errors = {} } = error as HttpError;

			throw Object.assign(new Error(message), {
				errors: Object.fromEntries(Object.entries(errors).map(([field, value]) => [field, messageOf(value)])),
			});
		}
	};

	if (editing && !record)
		return <AsyncState loading={!query?.error} error={query?.error} onRetry={() => void query?.refetch()} />;

	return (
		<BaseSchemaForm
			{...others}
			action={editing ? "edit" : "create"}
			defaultValues={editing ? record : defaultValues}
			onSubmit={submit}
		/>
	);
});

SchemaForm.displayName = "mantine-blocks/refine/SchemaForm";
