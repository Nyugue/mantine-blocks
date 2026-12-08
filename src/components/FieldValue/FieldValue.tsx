import { type Factory, factory, useProps } from "@mantine/core";
import type { FieldDefinition } from "../../core/filters";
import { TextDisplay, useFieldTypes } from "../../shared/fieldTypes";

export interface FieldValueProps
	extends Partial<Pick<FieldDefinition, "name" | "options" | "resource" | "currency" | "statusNamespace">> {
	/** How the value shows, from the field types: a built-in one such as `"money"`, `"enum"` or `"datetime"`, or one of `BlocksProvider`'s `fieldTypes` @default "text" */
	type?: FieldDefinition["type"];
	/** As the API gives it. A missing one shows as its type shows it, usually a dash. */
	value: unknown;
}

export type FieldValueFactory = Factory<{
	props: FieldValueProps;
}>;

const defaultProps = {
	type: "text",
} satisfies Partial<FieldValueProps>;

export const FieldValue = factory<FieldValueFactory>((_props) => {
	"use memo";

	const { type, value, ...definition } = useProps("FieldValue", defaultProps, _props);

	const fieldType = useFieldTypes();
	const Display = fieldType(type)?.display ?? TextDisplay;

	return <Display value={value} field={{ name: "", ...definition, type }} />;
});

FieldValue.displayName = "mantine-blocks/FieldValue";
