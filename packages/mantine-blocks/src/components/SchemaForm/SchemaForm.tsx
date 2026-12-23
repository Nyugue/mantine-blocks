import {
	Alert,
	Box,
	type BoxProps,
	Button,
	type ButtonProps,
	type ElementProps,
	type Factory,
	Group,
	genericFactory,
	SimpleGrid,
	Stack,
	type StylesApiProps,
	useProps,
	useStyles,
} from "@mantine/core";
import { schemaResolver, useForm } from "@mantine/form";
import { type ReactNode, type Ref, useMemo, useState } from "react";
import { type FieldDefinition, fieldLabel } from "../../core/filters";
import { formatNumber } from "../../core/format";
import { type FieldPath, readPath } from "../../core/path";
import { jsonSchemaOf, type SchemaField, schemaField } from "../../core/schemaFields";
import { type LeaveMessages, leaveDefaults, useUnsavedChangesGuard } from "../../hooks/useUnsavedChangesGuard";
import { useMutate } from "../../shared/asyncAction";
import { FormErrorSummary } from "../../shared/FormErrorSummary";
import {
	blank,
	type FieldErrorMessages,
	fieldErrorDefaults,
	fieldErrors,
	useFieldTypes,
} from "../../shared/fieldTypes";
import { unplacedErrors } from "../../shared/unplacedErrors";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { FieldInput } from "../FieldInput/FieldInput";
import { FormSection } from "../FormSection/FormSection";
import { SaveBar } from "../SaveBar/SaveBar";

export type StandardSchema = Parameters<typeof schemaResolver>[0];

export type SchemaOutput<S extends StandardSchema> = NonNullable<S["~standard"]["types"]>["output"];

export type SchemaFieldName<S extends StandardSchema> = [S] extends [never]
	? string
	: FieldPath<NonNullable<S["~standard"]["types"]>["input"]>;

/** What a form saves: its schema's output, or without one the values of its fields */
// biome-ignore lint/suspicious/noExplicitAny: the values of any fields
export type SchemaFormValues<S extends StandardSchema> = [S] extends [never] ? Record<string, any> : SchemaOutput<S>;

export type SchemaFormField<S extends StandardSchema = never> = [S] extends [never]
	? FieldDefinition
	: SchemaFieldName<S> | (Partial<FieldDefinition> & { name: SchemaFieldName<S> });

export interface SchemaFormSection<S extends StandardSchema = never> {
	/** Left out for a form of a single group */
	title?: ReactNode;
	/** Under the title */
	description?: ReactNode;
	fields: SchemaFormField<S>[];
}

export type SchemaFormStylesNames = "root" | "header" | "errorSummary" | "section" | "fields" | "footer" | "actions";

export interface SchemaFormProps<S extends StandardSchema = never>
	extends BoxProps,
		FieldErrorMessages,
		LeaveMessages,
		StylesApiProps<SchemaFormFactory>,
		ElementProps<"form", "onSubmit" | "children"> {
	/** Checks the values further than their fields do: a Zod, Valibot or any Standard Schema. Its output is saved over the values, and the fields' names must be its keys. One that describes itself as JSON Schema, such as Zod's, also gives its fields their type, `required`, `min`, `max` and options. */
	schema?: S;
	/** The fields, or groups of them, `{ title, description, fields }`, each a `FormSection` when it has a title. With a `schema`, a field can be its name alone. Each field's input comes from its type, a `required` one must be filled, and its type's `validate` checks the value. */
	sections: SchemaFormSection<S>[] | SchemaFormField<S>[];
	/** Lays the fields out side by side from the `sm` breakpoint up @default 1 */
	cols?: number;
	/** Names of the fields that take the whole row when there are several columns, such as a title or a long text */
	fullWidth?: SchemaFieldName<S>[];
	/** The saved record, or a new record's starting values. Change the form's `key` to start over from other values. */
	defaultValues?: Record<string, unknown>;
	/** Saves the values. Throw to keep the form with the message, and give the error `errors`, a message per field, to show them on their fields. */
	onSubmit: (values: SchemaFormValues<S>) => unknown;
	/** `"create"` ends the form with a submit button, `"edit"` shows `SaveBar` once a value changes @default "edit" */
	mode?: "create" | "edit";
	/** The submit button of a create form @default "Create" */
	submitLabel?: string;
	/** Props of that button, such as `color: "danger"` */
	submitButtonProps?: ButtonProps;
	/** Adds a cancel button before a create form's submit button */
	onCancel?: () => void;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** Above the fields, such as an `Alert` that says what saving does */
	children?: ReactNode;
	/** Shown when `onSubmit` throws something other than an Error @default "Couldn't save. Try again." */
	errorMessage?: ReactNode;
	/** Lists the fields that have an error, each with a link to it, above or below them @default false */
	errorSummary?: "top" | "bottom" | false;
	/** The error summary's title @default (count, formatted) => count === 1 ? "There's 1 problem" : `There are ${formatted} problems` */
	errorSummaryLabel?: (count: number, formatted: string) => string;
	__staticSelector?: string;
}

export type SchemaFormFactory = Factory<{
	props: SchemaFormProps;
	ref: HTMLFormElement;
	stylesNames: SchemaFormStylesNames;
	signature: <S extends StandardSchema = never>(
		props: SchemaFormProps<S> & { ref?: Ref<HTMLFormElement> },
	) => React.JSX.Element;
}>;

const defaultProps = {
	mode: "edit",
	cols: 1,
	submitLabel: "Create",
	cancelLabel: "Cancel",
	errorMessage: "Couldn't save. Try again.",
	errorSummary: false,
	errorSummaryLabel: (count: number, formatted: string) =>
		count === 1 ? "There's 1 problem" : `There are ${formatted} problems`,
	...leaveDefaults,
	...fieldErrorDefaults,
} satisfies Partial<SchemaFormProps>;

function valuesOf(entries: [path: string, value: unknown][]) {
	const values: Record<string, unknown> = {};

	for (const [path, value] of entries) {
		const keys = path.split(".");
		const last = keys.pop() as string;
		let target = values;

		for (const key of keys) {
			target[key] ??= {};
			target = target[key] as Record<string, unknown>;
		}

		target[last] = value;
	}

	return values;
}

interface FormSectionFields extends Omit<SchemaFormSection, "fields"> {
	fields: SchemaField[];
}

type AnyField = SchemaFormField<StandardSchema>;

function sectionsOf(
	sections: (AnyField | SchemaFormSection<StandardSchema>)[],
	schema: StandardSchema | undefined,
): FormSectionFields[] {
	const json = schema && jsonSchemaOf(schema);

	const whole = (given: AnyField): SchemaField => {
		const own = typeof given === "string" ? { name: given } : given;
		const definition = { ...(json && schemaField(json, own.name)), ...own };

		if (definition.type === undefined) {
			throw new Error(`SchemaForm: give the field "${own.name}" a type, since its schema doesn't say one`);
		}

		return { ...definition, type: definition.type };
	};

	const groups = sections.filter((entry) => typeof entry === "object" && "fields" in entry);

	if (groups.length === 0) {
		return [{ fields: (sections as AnyField[]).map(whole) }];
	}

	return groups.map((group) => ({ ...group, fields: group.fields.map(whole) }));
}

export const SchemaForm = genericFactory<SchemaFormFactory>(<S extends StandardSchema>(_props: SchemaFormProps<S>) => {
	"use memo";

	const props = useProps("SchemaForm", defaultProps, _props);
	const {
		schema,
		sections: typedSections,
		cols,
		fullWidth,
		defaultValues,
		onSubmit,
		mode,
		submitLabel,
		submitButtonProps,
		onCancel,
		cancelLabel,
		children,
		errorMessage,
		errorSummary,
		errorSummaryLabel,
		leaveMessage,
		leaveLabel,
		stayLabel,
		requiredError,
		invalidError,
		__staticSelector,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<SchemaFormFactory>({
		name: ["SchemaForm", __staticSelector],
		classes: {},
		props: props as unknown as SchemaFormProps,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [failure, setFailure] = useState<ReactNode>(null);

	const sections = useMemo(
		() => sectionsOf(typedSections as Parameters<typeof sectionsOf>[0], schema),
		[typedSections, schema],
	);

	const fieldType = useFieldTypes();
	const [{ locale }] = useFormatSettings();
	const fields = sections.flatMap((section) => section.fields).filter((field) => fieldType(field.type)?.input);
	const shown = (values: Record<string, unknown>) => fields.filter((field) => field.visibleWhen?.(values) ?? true);

	const kept = (values: Record<string, unknown>) =>
		valuesOf(
			shown(values).flatMap((field): [string, unknown][] => {
				const value = readPath(values, field.name);

				if (!blank(value)) {
					return [[field.name, value]];
				}

				// A cleared input holds "" or null, which an optional key refuses. An edit keeps it, since leaving the key out would leave the old value.
				if (mode === "create" && field.optional) {
					return [];
				}

				return [[field.name, field.nullable ? null : value]];
			}),
		);

	const form = useForm({
		mode: "controlled",
		initialValues: valuesOf(fields.map(({ name }) => [name, readPath(defaultValues, name)])),
		validate: async (values) => ({
			...fieldErrors(shown(values), values, fieldType, { requiredError, invalidError }),
			...(schema && (await schemaResolver(schema)(kept(values)))),
		}),
	});

	const mutate = useMutate();
	const { leaveModal } = useUnsavedChangesGuard(mode === "create" && form.isDirty(), leaveMessage, {
		leaveLabel,
		stayLabel,
	});

	const submit = form.onSubmit(
		async (values) => {
			setFailure(null);

			const visibleValues = kept(values);
			const result = await schema?.["~standard"].validate(visibleValues);

			if (result?.issues) {
				return;
			}

			const saved = { ...visibleValues, ...(result?.value as object) } as SchemaFormValues<S>;

			try {
				await mutate(() => onSubmit(saved));
				form.resetDirty(values);
			} catch (error) {
				const { errors } = (error ?? {}) as { errors?: Record<string, ReactNode> };

				if (errors) {
					form.setErrors(errors);
				}

				setFailure(error instanceof Error ? error.message : errorMessage);
			}
		},
		(errors) => {
			if (!errorSummary) {
				form.focusInput(Object.keys(errors)[0] ?? "");
			}
		},
	);

	const visible = shown(form.values);
	const refusal = failure ?? (errorSummary ? null : unplacedErrors(form.errors, visible));

	const summary = errorSummary && (
		<FormErrorSummary
			errors={form.errors}
			labels={Object.fromEntries(fields.map((field) => [field.name, fieldLabel(field)]))}
			title={(count) => errorSummaryLabel(count, formatNumber(count, { locale }))}
			mb={errorSummary === "top" ? "md" : undefined}
			{...getStyles("errorSummary")}
		/>
	);
	const grid = { cols: { base: 1, sm: cols }, spacing: "md" };

	const input = (field: SchemaField) => {
		if (!visible.includes(field)) {
			return null;
		}

		const { name } = field;
		const { value, onChange, error } = form.getInputProps(name);

		const control = (
			<FieldInput key={name} {...field} value={value} onChange={onChange} error={error} data-path={name} />
		);

		return (fullWidth as string[] | undefined)?.includes(name) ? (
			<Box key={name} style={{ gridColumn: "1 / -1" }}>
				{control}
			</Box>
		) : (
			control
		);
	};

	return (
		<Box component="form" noValidate onSubmit={submit} {...getStyles("root")} {...others}>
			{errorSummary === "top" && summary}
			{children && (
				<Box mb="md" {...getStyles("header")}>
					{children}
				</Box>
			)}
			{sections.map((section) => {
				const key = section.fields.map((field) => field.name).join();

				const inputs = (
					<SimpleGrid key={key} {...grid} {...getStyles("fields")}>
						{section.fields.map(input)}
					</SimpleGrid>
				);

				return section.title === undefined ? (
					inputs
				) : (
					<FormSection key={key} title={section.title} description={section.description} {...getStyles("section")}>
						{inputs}
					</FormSection>
				);
			})}

			{mode === "create" ? (
				<Stack gap="md" mt="xl" {...getStyles("footer")}>
					{errorSummary === "bottom" && summary}
					{refusal && (
						<Alert color="danger" variant="light">
							{refusal}
						</Alert>
					)}
					<Group justify="flex-end" {...getStyles("actions")}>
						{onCancel && (
							<Button disabled={form.submitting} onClick={onCancel}>
								{cancelLabel}
							</Button>
						)}
						<Button variant="filled" type="submit" loading={form.submitting} {...submitButtonProps}>
							{submitLabel}
						</Button>
					</Group>
				</Stack>
			) : (
				<>
					{errorSummary === "bottom" && <Box mt="xl">{summary}</Box>}
					<SaveBar
						dirty={form.isDirty()}
						saving={form.submitting}
						error={refusal}
						onDiscard={() => {
							setFailure(null);
							form.reset();
						}}
						leaveMessage={leaveMessage}
						leaveLabel={leaveLabel}
						stayLabel={stayLabel}
					/>
				</>
			)}
			{!form.submitting && leaveModal}
		</Box>
	);
});

SchemaForm.displayName = "mantine-blocks/SchemaForm";
