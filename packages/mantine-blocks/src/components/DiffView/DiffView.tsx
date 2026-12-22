import { type Factory, factory, Spoiler, Table, type TableProps, Text, useProps } from "@mantine/core";
import type { ReactNode } from "react";
import { type FieldDefinition, fieldLabel } from "../../core/filters";
import { emptyValue } from "../../core/format";
import { TextDisplay, useFieldTypes } from "../../shared/fieldTypes";

export interface DiffChange {
	field: string;
	/** @default the label of its field in `fields`, or its name in words */
	label?: string;
	before: unknown;
	after: unknown;
	/** Formats both values @default as its field in `fields` shows them, or as text */
	render?: (value: unknown) => ReactNode;
	/** Names the keys of a changed object, which show as they are without it */
	labels?: Record<string, string>;
}

export interface DiffViewProps extends Omit<TableProps, "children"> {
	/** Changed objects get a row for each changed key */
	changes: DiffChange[];
	/** The fields that name each change and show its values, by its `field` */
	fields?: FieldDefinition[];
	/** @default "Field" */
	fieldLabel?: string;
	/** @default "Before" */
	beforeLabel?: string;
	/** @default "After" */
	afterLabel?: string;
	/** Opens a long value @default "Show all" */
	showAllLabel?: string;
	/** @default "Show less" */
	showLessLabel?: string;
}

export type DiffViewFactory = Factory<{
	props: DiffViewProps;
	ref: HTMLTableElement;
}>;

const defaultProps = {
	fieldLabel: "Field",
	beforeLabel: "Before",
	afterLabel: "After",
	showAllLabel: "Show all",
	showLessLabel: "Show less",
	verticalSpacing: "xs",
} satisfies Partial<DiffViewProps>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null && !Array.isArray(value);

function rows(changes: (DiffChange & { label: string })[]) {
	return changes.flatMap((change) => {
		const { before, after } = change;

		if (!isRecord(before) || !isRecord(after)) {
			return [change];
		}

		return Object.keys({ ...before, ...after })
			.filter((key) => JSON.stringify(before[key]) !== JSON.stringify(after[key]))
			.map((key) => ({
				...change,
				field: `${change.field}.${key}`,
				label: `${change.label} · ${change.labels?.[key] ?? key}`,
				before: before[key],
				after: after[key],
			}));
	});
}

export const plainText = (content: unknown) =>
	typeof content === "object" ? JSON.stringify(content) : String(content);

/** Each change named and drawn as its field in `fields` shows it, with a changed object split into its changed keys */
export function useChangeRows(changes: DiffChange[], fields: FieldDefinition[] | undefined) {
	const fieldType = useFieldTypes();

	const named = changes.map((change) => {
		const field = fields?.find((candidate) => candidate.name === change.field);
		const Display = field && fieldType(field.type)?.display;
		const shown =
			field && Display && Display !== TextDisplay
				? (value: unknown) => <Display value={value} field={field} />
				: undefined;

		return {
			...change,
			label: change.label ?? fieldLabel(field ?? { name: change.field }),
			render: change.render ?? shown,
		};
	});

	return rows(named);
}

export const DiffView = factory<DiffViewFactory>((_props) => {
	"use memo";

	const {
		changes,
		fields,
		fieldLabel: fieldHeading,
		beforeLabel,
		afterLabel,
		showAllLabel,
		showLessLabel,
		...others
	} = useProps("DiffView", defaultProps, _props);

	const changeRows = useChangeRows(changes, fields);

	const renderValue = (content: unknown, render: DiffChange["render"], kind: "before" | "after") => {
		if (content == null || content === "") {
			return <Text c="dimmed">{emptyValue}</Text>;
		}

		const shown = render ? render(content) : plainText(content);

		const text = (
			<Text
				span
				bg={`var(--mantine-color-${kind === "before" ? "danger" : "success"}-light)`}
				px="xs"
				style={{ borderRadius: "var(--mantine-radius-xs)", wordBreak: "break-word" }}
			>
				{shown}
			</Text>
		);

		return typeof shown === "string" && shown.length > 80 ? (
			<Spoiler
				// eslint-disable-next-line blocks/no-local-design -- Spoiler takes its height in pixels: a long value's first two lines
				maxHeight={48}
				showLabel={showAllLabel}
				hideLabel={showLessLabel}
			>
				{text}
			</Spoiler>
		) : (
			text
		);
	};

	return (
		<Table {...others}>
			<Table.Thead>
				<Table.Tr>
					<Table.Th>{fieldHeading}</Table.Th>
					<Table.Th>{beforeLabel}</Table.Th>
					<Table.Th>{afterLabel}</Table.Th>
				</Table.Tr>
			</Table.Thead>
			<Table.Tbody>
				{changeRows.map((row) => (
					<Table.Tr key={row.field}>
						<Table.Td>
							<Text c="dimmed">{row.label}</Text>
						</Table.Td>
						<Table.Td>{renderValue(row.before, row.render, "before")}</Table.Td>
						<Table.Td>{renderValue(row.after, row.render, "after")}</Table.Td>
					</Table.Tr>
				))}
			</Table.Tbody>
		</Table>
	);
});

DiffView.displayName = "mantine-blocks/DiffView";
