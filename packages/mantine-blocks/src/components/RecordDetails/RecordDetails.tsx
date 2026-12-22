import {
	Accordion,
	DataList,
	type DataListProps,
	type Factory,
	factory,
	px,
	Spoiler,
	Text,
	useMantineTheme,
	useProps,
} from "@mantine/core";
import type { ReactNode } from "react";
import { type FieldDefinition, fieldLabel } from "../../core/filters";
import { readPath } from "../../core/path";
import { blank, useFieldTypes } from "../../shared/fieldTypes";
import { FieldValue } from "../FieldValue/FieldValue";
import { InlineEdit } from "../InlineEdit/InlineEdit";
import classes from "./RecordDetails.module.css";

export interface RecordDetailsSection {
	title: ReactNode;
	/** Names from `fields`, in their order in the section */
	fields: string[];
}

export interface RecordDetailsProps extends DataListProps {
	/** The record whose `fields` it shows */
	record?: unknown;
	/** Each shown as its type shows a value, such as "money" with `MoneyText`. A field the record has no value for is left out, unless it edits in place. */
	fields?: FieldDefinition[];
	/** Groups the fields under titles that fold, all open at first. A section none of whose fields shows is left out, and so is a field in no section. */
	sections?: RecordDetailsSection[];
	/** Edits each value in place with `InlineEdit`, unless its field is `disabled` or its type has no input. It may be async: the new value shows at once, and the input opens again with the error if it throws. */
	onSave?: (field: FieldDefinition, value: unknown) => unknown;
	/** Items after the fields, or after the sections, each a `RecordDetails.Item` */
	children?: ReactNode;
	/** Shows the rest of a long text, which shows its first lines @default "Show more" */
	showMoreLabel?: string;
	/** @default "Show less" */
	showLessLabel?: string;
}

export interface RecordDetailsItemProps {
	label: ReactNode;
	/** The value. The item is left out while it's `null`, `undefined`, `false` or empty. */
	children?: ReactNode;
}

export type RecordDetailsFactory = Factory<{
	props: RecordDetailsProps;
	ref: HTMLElement;
	staticComponents: { Item: typeof RecordDetailsItem };
}>;

const defaultProps = {
	gap: "xs",
	showMoreLabel: "Show more",
	showLessLabel: "Show less",
} satisfies Partial<RecordDetailsProps>;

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

const longTextLines = 4;

interface LongTextProps {
	value: string;
	showMoreLabel: string;
	showLessLabel: string;
}

/** Its first lines, and the rest from a toggle */
function LongText({ value, showMoreLabel, showLessLabel }: LongTextProps) {
	const theme = useMantineTheme();
	const lineHeight = Number(px(theme.fontSizes.sm)) * Number(theme.lineHeights.sm);

	return (
		<Spoiler
			maxHeight={Math.ceil(lineHeight * longTextLines)}
			showLabel={showMoreLabel}
			hideLabel={showLessLabel}
			transitionDuration={0}
			classNames={{ control: classes.more }}
		>
			<Text size="sm" style={{ whiteSpace: "pre-wrap" }}>
				{value}
			</Text>
		</Spoiler>
	);
}

export const RecordDetails = factory<RecordDetailsFactory>((_props) => {
	"use memo";

	const {
		record,
		fields = [],
		sections,
		onSave,
		children,
		size,
		gap,
		orientation,
		withDivider,
		labelWidth,
		showMoreLabel,
		showLessLabel,
		classNames,
		styles,
		vars,
		unstyled,
		attributes,
		...others
	} = useProps("RecordDetails", defaultProps, _props);

	const fieldType = useFieldTypes();

	const list = { size, gap, orientation, withDivider, labelWidth, classNames, styles, vars, unstyled, attributes };

	const item = (field: FieldDefinition) => {
		const value = readPath(record, field.name);
		const text =
			field.type === "longtext" && typeof value === "string" ? (
				<LongText value={value} showMoreLabel={showMoreLabel} showLessLabel={showLessLabel} />
			) : undefined;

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
	};

	if (!sections) {
		return (
			<DataList {...(others as DataListProps)} {...list}>
				{fields.map(item)}
				{children}
			</DataList>
		);
	}

	const shown = sections.flatMap(({ title, fields: names }, index) => {
		const items = names.flatMap((name) => {
			const field = fields.find((other) => other.name === name);

			return (field && item(field)) ?? [];
		});

		return items.length > 0 ? [{ title, items, value: String(index) }] : [];
	});

	return (
		<Accordion
			multiple
			defaultValue={sections.map((_, index) => String(index))}
			order={2}
			chevronSize="1em"
			classNames={classes}
			{...(others as object)}
		>
			{shown.map(({ title, items, value }) => (
				<Accordion.Item key={value} value={value}>
					<Accordion.Control>{title}</Accordion.Control>
					<Accordion.Panel>
						<DataList {...list}>{items}</DataList>
					</Accordion.Panel>
				</Accordion.Item>
			))}
			{children && <DataList {...list}>{children}</DataList>}
		</Accordion>
	);
});

RecordDetails.displayName = "mantine-blocks/RecordDetails";
RecordDetails.Item = RecordDetailsItem;
