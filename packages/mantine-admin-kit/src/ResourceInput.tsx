import { Box } from "@mantine/core";
import { type FieldDefinition, FieldInput, fieldError, useFieldTypes } from "mantine-blocks";
import { useInput, useResourceContext, useTranslateLabel, ValidationError, type ValidationErrorMessage } from "ra-core";
import { createContext, use } from "react";
import { useWatch } from "react-hook-form";
import { definedField, useDefinition } from "./defineResource";

export interface ResourceInputProps {
	/** The definition's field it edits, such as `"price"` */
	source: string;
}

export function ResourceInput({ source }: ResourceInputProps) {
	return <FormFieldInput field={definedField(useDefinition("ResourceInput"), source, "ResourceInput")} />;
}

const same = (value: unknown) => value;

export const FocusFieldContext = createContext((element: HTMLElement) => element.focus());

const messages: { requiredError: ValidationErrorMessage; invalidError: ValidationErrorMessage } = {
	requiredError: "ra.validation.required",
	invalidError: { message: "mantine-admin-kit.validation.invalid", args: { _: "Invalid value" } },
};

export function FormFieldInput({ field }: { field: FieldDefinition }) {
	return field.visibleWhen ? <ShownWhen field={field} /> : <BoundInput field={field} />;
}

function ShownWhen({ field }: { field: FieldDefinition }) {
	const values = useWatch();

	return field.visibleWhen?.(values) ? <BoundInput field={field} /> : null;
}

function BoundInput({ field }: { field: FieldDefinition }) {
	const fieldType = useFieldTypes();
	const resource = useResourceContext();
	const translateLabel = useTranslateLabel();
	const focusField = use(FocusFieldContext);
	const { field: input, fieldState } = useInput({
		source: field.name,
		format: same,
		shouldUnregister: field.visibleWhen !== undefined,
		validate: (value: unknown) => {
			const error = fieldError(field, value, fieldType, messages);

			return typeof error === "string" || error === undefined ? error : messages.invalidError;
		},
	});

	return (
		<Box
			ref={(node: HTMLDivElement | null) =>
				input.ref(
					node && {
						focus: () => {
							const target = node.querySelector<HTMLElement>("input, textarea, button");

							if (target) {
								focusField(target);
							}
						},
					},
				)
			}
		>
			<FieldInput
				{...field}
				label={translateLabel({ label: field.label, source: field.name, resource })}
				value={input.value}
				onChange={input.onChange}
				error={fieldState.error?.message && <ValidationError error={fieldState.error.message} />}
				data-path={field.name}
			/>
		</Box>
	);
}
