import { DataList, type DataListProps, type Factory, factory, useProps } from "@mantine/core";
import { type ReactNode, use } from "react";
import { type FieldDefinition, fieldLabel } from "../../core/filters";
import { readPath } from "../../core/path";
import { blank, TextDisplay, useFieldTypes } from "../../shared/fieldTypes";
import { RecordContext } from "../../shared/record";

export interface RecordDetailsProps extends DataListProps {
	/** The record whose `fields` it shows @default the page's record, inside a ResourcePage */
	record?: unknown;
	/** Each shown as its type shows a value, such as "money" with `MoneyText`. Inside a `ResourcePage`, a name stands for that field of its resource. A field the record has no value for is left out. */
	fields?: (FieldDefinition | string)[];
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
	if (empty(children) || children === false) return null;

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

	const { record: ownRecord, fields = [], children, ...others } = useProps("RecordDetails", null, _props);
	const fieldType = useFieldTypes();
	const page = use(RecordContext);
	const record = ownRecord ?? page?.record;
	const known = fields.flatMap((field) =>
		typeof field === "string" ? (page?.resource.fields?.filter(({ name }) => name === field) ?? []) : [field],
	);

	return (
		<DataList {...others}>
			{known.map((field) => {
				const value = readPath(record, field.name);
				const Display = fieldType(field.type)?.display ?? TextDisplay;

				return empty(value) ? null : (
					<RecordDetailsItem key={field.name} label={fieldLabel(field)}>
						<Display value={value} field={field} />
					</RecordDetailsItem>
				);
			})}
			{children}
		</DataList>
	);
});

RecordDetails.displayName = "mantine-blocks/RecordDetails";
RecordDetails.Item = RecordDetailsItem;
