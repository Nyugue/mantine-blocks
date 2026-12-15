import { DataList, type DataListProps, type Factory, factory, Text, useProps } from "@mantine/core";
import type { ReactNode } from "react";
import { type FieldDefinition, fieldLabel } from "../../core/filters";
import { readPath } from "../../core/path";
import { blank } from "../../shared/fieldTypes";
import { FieldValue } from "../FieldValue/FieldValue";

export interface RecordDetailsProps extends DataListProps {
	/** The record whose `fields` it shows */
	record?: unknown;
	/** Each shown as its type shows a value, such as "money" with `MoneyText`. A field the record has no value for is left out. */
	fields?: FieldDefinition[];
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

export const RecordDetails = factory<RecordDetailsFactory>((_props) => {
	"use memo";

	const { record, fields = [], children, ...others } = useProps("RecordDetails", null, _props);

	return (
		<DataList {...others}>
			{fields.map((field) => {
				const value = readPath(record, field.name);

				return empty(value) ? null : (
					<RecordDetailsItem key={field.name} label={fieldLabel(field)}>
						{field.type === "longtext" && typeof value === "string" ? (
							<Text size="sm" style={{ whiteSpace: "pre-wrap" }}>
								{value}
							</Text>
						) : (
							<FieldValue {...field} value={value} />
						)}
					</RecordDetailsItem>
				);
			})}
			{children}
		</DataList>
	);
});

RecordDetails.displayName = "mantine-blocks/RecordDetails";
RecordDetails.Item = RecordDetailsItem;
