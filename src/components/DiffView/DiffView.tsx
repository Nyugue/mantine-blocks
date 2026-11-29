import { type Factory, factory, Spoiler, Table, type TableProps, Text, useProps } from "@mantine/core";
import type { ReactNode } from "react";
import { emptyValue } from "../../core/format";

export interface DiffChange {
	field: string;
	label: string;
	before: unknown;
	after: unknown;
	/** Formats both values, which show as text without it */
	render?: (value: unknown) => ReactNode;
	/** Names the keys of a changed object, which show as they are without it */
	labels?: Record<string, string>;
}

export interface DiffViewProps extends Omit<TableProps, "children"> {
	/** Changed objects get a row for each changed key */
	changes: DiffChange[];
	/** @default "Field" */
	fieldLabel?: ReactNode;
	/** @default "Before" */
	beforeLabel?: ReactNode;
	/** @default "After" */
	afterLabel?: ReactNode;
	/** Opens a long value @default "Show all" */
	showAllLabel?: ReactNode;
	/** @default "Show less" */
	showLessLabel?: ReactNode;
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

function rows(changes: DiffChange[]) {
	return changes.flatMap((change) => {
		const { before, after } = change;

		if (!isRecord(before) || !isRecord(after)) return [change];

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

export const DiffView = factory<DiffViewFactory>((_props) => {
	"use memo";

	const { changes, fieldLabel, beforeLabel, afterLabel, showAllLabel, showLessLabel, ...others } = useProps(
		"DiffView",
		defaultProps,
		_props,
	);

	const renderValue = (content: unknown, render: DiffChange["render"], kind: "before" | "after") => {
		if (content == null || content === "") {
			return (
				<Text size="sm" c="dimmed">
					{emptyValue}
				</Text>
			);
		}

		const shown = render ? render(content) : typeof content === "object" ? JSON.stringify(content) : String(content);

		const text = (
			<Text
				span
				size="sm"
				bg={`var(--mantine-color-${kind === "before" ? "danger" : "success"}-light)`}
				px={6}
				py={2}
				style={{ borderRadius: "var(--mantine-radius-xs)", wordBreak: "break-word" }}
			>
				{shown}
			</Text>
		);

		return typeof shown === "string" && shown.length > 80 ? (
			<Spoiler maxHeight={48} showLabel={showAllLabel} hideLabel={showLessLabel}>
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
					<Table.Th>{fieldLabel}</Table.Th>
					<Table.Th>{beforeLabel}</Table.Th>
					<Table.Th>{afterLabel}</Table.Th>
				</Table.Tr>
			</Table.Thead>
			<Table.Tbody>
				{rows(changes).map((row) => (
					<Table.Tr key={row.field}>
						<Table.Td>
							<Text size="sm" c="dimmed">
								{row.label}
							</Text>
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
