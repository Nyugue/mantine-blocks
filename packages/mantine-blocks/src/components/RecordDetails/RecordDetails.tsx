import { DataList, type DataListProps, type Factory, factory, Text, useProps } from "@mantine/core";
import type { ReactNode } from "react";
import { type FieldDefinition, fieldLabel } from "../../core/filters";
import { readPath } from "../../core/path";
import { blank, useFieldTypes } from "../../shared/fieldTypes";
import { FieldValue } from "../FieldValue/FieldValue";
import { InlineEdit } from "../InlineEdit/InlineEdit";

export interface RecordDetailsProps extends DataListProps {
	/** The record whose `fields` it shows */
	record?: unknown;
	/** Each shown as its type shows a value, such as "money" with `MoneyText`. A field the record has no value for is left out, unless it edits in place. */
	fields?: FieldDefinition[];
	/** Edits each value in place with `InlineEdit`, unless its field is `disabled` or its type has no input. It may be async: the new value shows at once, and the input opens again with the error if it throws. */
	onSave?: (field: FieldDefinition, value: unknown) => unknown;
	/** Items after the fields, each a `RecordDetails.Item` */
	children?: ReactNode;
}

export interface RecordDetailsItemProps {
	label: ReactNode;
	/** The value. The item is left out while it's `null`, `undefined`, `false` or empty. */
	children?: ReactNode;
}

export type RecordDetailsFactory = Factory<{
	props: RecordDetailsProps;
	ref: HTMLDListElement;
	staticComponents: { Item: typeof RecordDetailsItem };
}>;

const empty = (value: unknown) => blank(value) || (Array.isArray(value) && value.length === 0);

function RecordDetailsItem({ label, children }: RecordDetailsItemProps) {
	if (empty(children) || children === false) {
		return null;
	}

	return (
		<DataList.Item>
			<DataList.ItemLabel>{label}</DataList.ItemLabel>
			<DataList.ItemValue miw={0} style={{ overflowWrap: "anywhere" }}>
				{children}
			</DataList.ItemValue>
		</DataList.Item>
	);
}

RecordDetailsItem.displayName = "mantine-blocks/RecordDetailsItem";

const longText = (field: FieldDefinition, value: unknown) =>
	field.type === "longtext" && typeof value === "string" ? (
		<Text size="sm" style={{ whiteSpace: "pre-wrap" }}>
			{value}
		</Text>
	) : undefined;

export const RecordDetails = factory<RecordDetailsFactory>((_props) => {
	"use memo";

	const { record, fields = [], onSave, children, ...others } = useProps("RecordDetails", null, _props);

	const fieldType = useFieldTypes();

	return (
		<DataList {...others}>
			{fields.map((field) => {
				const value = readPath(record, field.name);
				const text = longText(field, value);

				if (onSave && !field.disabled && fieldType(field.type)?.input) {
					return (
						<RecordDetailsItem key={field.name} label={fieldLabel(field)}>
							<InlineEdit field={field} value={value} onSave={(next) => onSave(field, next)}>
								{text}
							</InlineEdit>
						</RecordDetailsItem>
					);
				}

				return empty(value) ? null : (
					<RecordDetailsItem key={field.name} label={fieldLabel(field)}>
						{text ?? <FieldValue {...field} value={value} />}
					</RecordDetailsItem>
				);
			})}
			{children}
		</DataList>
	);
});

RecordDetails.displayName = "mantine-blocks/RecordDetails";
RecordDetails.Item = RecordDetailsItem;
