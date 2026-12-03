import {
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	Group,
	genericFactory,
	Text,
	useProps,
} from "@mantine/core";
import { schemaResolver, useForm } from "@mantine/form";
import { type ReactNode, type Ref, useState } from "react";
import type { FieldDefinition } from "../../core/filters";
import { readPath } from "../../core/path";
import { useUnsavedChangesGuard } from "../../hooks/useUnsavedChangesGuard";
import { useFieldTypes } from "../../shared/fieldTypes";
import { FormSection } from "../FormSection/FormSection";
import { SaveBar } from "../SaveBar/SaveBar";

export type StandardSchema = Parameters<typeof schemaResolver>[0];

export type SchemaOutput<S extends StandardSchema> = NonNullable<S["~standard"]["types"]>["output"];

export interface SchemaFormSection {
	title: ReactNode;
	description?: ReactNode;
	/** Names from `fields`, in their order in the section */
	fields: string[];
}

export interface SchemaFormProps<S extends StandardSchema = StandardSchema>
	extends BoxProps,
		ElementProps<"form", "onSubmit" | "children"> {
	/** Validates the values: a Zod, Valibot or any Standard Schema */
	schema: S;
	/** Labels and types, as for `FilterScope` and tables. Each field's input comes from its type. */
	fields: FieldDefinition[];
	/** The groups of fields, each a `FormSection`. Only these fields are edited and saved. */
	sections: SchemaFormSection[];
	/** The saved record, or a new record's starting values. Change the form's `key` to start over from other values. */
	defaultValues?: Record<string, unknown>;
	/** Saves the schema's output. Throw to keep the form with the message, and give the error `errors`, a message per field, to show them on their fields. */
	onSubmit: (values: SchemaOutput<S>) => unknown;
	/** `"create"` ends the form with a submit button, `"edit"` shows `SaveBar` once a value changes @default "edit" */
	action?: "create" | "edit";
	/** The submit button of a create form @default "Create" */
	submitLabel?: ReactNode;
	/** Shown when `onSubmit` throws something other than an Error @default "Couldn't save. Try again." */
	errorMessage?: ReactNode;
}

export type SchemaFormFactory = Factory<{
	props: SchemaFormProps;
	ref: HTMLFormElement;
	signature: <S extends StandardSchema>(
		props: SchemaFormProps<S> & { ref?: Ref<HTMLFormElement> },
	) => React.JSX.Element;
}>;

const defaultProps = {
	action: "edit",
	submitLabel: "Create",
	errorMessage: "Couldn't save. Try again.",
} satisfies Partial<SchemaFormProps>;

function valuesOf(record: Record<string, unknown> | undefined, sections: SchemaFormSection[]) {
	const values: Record<string, unknown> = {};

	for (const path of sections.flatMap((section) => section.fields)) {
		const keys = path.split(".");
		const last = keys.pop() as string;
		let target = values;

		for (const key of keys) {
			target[key] ??= {};
			target = target[key] as Record<string, unknown>;
		}

		target[last] = readPath(record, path);
	}

	return values;
}

export const SchemaForm = genericFactory<SchemaFormFactory>(<S extends StandardSchema>(_props: SchemaFormProps<S>) => {
	"use memo";

	const { schema, fields, sections, defaultValues, onSubmit, action, submitLabel, errorMessage, ...others } = useProps(
		"SchemaForm",
		defaultProps,
		_props,
	);
	const fieldType = useFieldTypes();
	const [failure, setFailure] = useState<ReactNode>(null);

	const form = useForm({
		mode: "controlled",
		initialValues: valuesOf(defaultValues, sections),
		validate: schemaResolver(schema),
	});

	useUnsavedChangesGuard(action === "create" && form.isDirty());

	const submit = form.onSubmit(async (values) => {
		setFailure(null);

		const result = await schema["~standard"].validate(values);

		if (result.issues) return;

		try {
			await onSubmit(result.value as SchemaOutput<S>);
			form.resetDirty(values);
		} catch (error) {
			const { errors } = (error ?? {}) as { errors?: Record<string, ReactNode> };

			if (errors) form.setErrors(errors);
			setFailure(error instanceof Error ? error.message : errorMessage);
		}
	});

	return (
		<Box component="form" noValidate onSubmit={submit} {...others}>
			{sections.map((section) => (
				<FormSection key={section.fields.join()} title={section.title} description={section.description}>
					{section.fields.map((name) => {
						const field = fields.find((candidate) => candidate.name === name);
						const Input = field && fieldType(field.type)?.input;

						if (!field || !Input) return null;

						const { value, onChange, error } = form.getInputProps(name);

						return (
							<Input key={name} field={field} label={field.label} value={value} onChange={onChange} error={error} />
						);
					})}
				</FormSection>
			))}

			{action === "create" ? (
				<Group justify="flex-end" mt="xl">
					{failure && (
						<Text size="sm" fw={500} c="danger" role="alert">
							{failure}
						</Text>
					)}
					<Button type="submit" loading={form.submitting}>
						{submitLabel}
					</Button>
				</Group>
			) : (
				<SaveBar
					dirty={form.isDirty()}
					saving={form.submitting}
					error={failure}
					onDiscard={() => {
						setFailure(null);
						form.reset();
					}}
				/>
			)}
		</Box>
	);
});

SchemaForm.displayName = "mantine-blocks/SchemaForm";
