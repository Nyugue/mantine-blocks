import { Alert, Button, type Factory, factory, Group, Input, Modal, Radio, Stack, Text, useProps } from "@mantine/core";
import { IconDownload } from "@tabler/icons-react";
import { type DataTableColumn, humanize, useDataTableColumns } from "mantine-datatable";
import { cloneElement, type MouseEvent, type ReactElement, type ReactNode, useState, useTransition } from "react";
import type { FieldDefinition } from "../../core/filters";
import { formatNumber } from "../../core/format";
import { readPath } from "../../core/path";
import type { RecordSelection } from "../../hooks/useRecordSelection";
import { type FilterState, useFilterScope, useFilters } from "../../shared/filterScope";
import { useFormatSettings } from "../../theme/BlocksProvider";

export interface ExportDialogProps {
	/** The trigger, usually a button, which opens the dialog on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** From `useFieldColumns`: the file holds the columns the table shows, in its order */
	dataTable: { columns: DataTableColumn<never>[]; storeColumnsKey?: string };
	/** From `useRecordSelection` */
	selection: Pick<RecordSelection, "count" | "total" | "target">;
	/** Returns every record that matches, sorted as the table is. The dialog stays open while it runs and shows the error if it throws. */
	fetchMatching: (matching: FilterState) => unknown[] | Promise<unknown[]>;
	/** Without the `.csv` extension @default "export" */
	fileName?: string;
	/** @default (count, formatted) => `Export ${formatted} rows` */
	title?: (count: number, formatted: string) => ReactNode;
	/** @default "Rows" */
	rowsLabel?: ReactNode;
	/** @default (count, formatted) => `Selected (${formatted})` */
	selectedLabel?: (count: number, formatted: string) => ReactNode;
	/** @default (count, formatted) => `All matching (${formatted})` */
	matchingLabel?: (count: number, formatted: string) => ReactNode;
	/** Heads the list of columns in the file @default "Columns" */
	columnsLabel?: ReactNode;
	/** @default "Download CSV" */
	downloadLabel?: ReactNode;
	/** @default "Cancel" */
	cancelLabel?: ReactNode;
	/** Shown when `fetchMatching` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type ExportDialogFactory = Factory<{
	props: ExportDialogProps;
}>;

const defaultProps = {
	fileName: "export",
	title: (count: number, formatted: string) => `Export ${formatted} ${count === 1 ? "row" : "rows"}`,
	rowsLabel: "Rows",
	selectedLabel: (_: number, formatted: string) => `Selected (${formatted})`,
	matchingLabel: (_: number, formatted: string) => `All matching (${formatted})`,
	columnsLabel: "Columns",
	downloadLabel: "Download CSV",
	cancelLabel: "Cancel",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<ExportDialogProps>;

function textOf(value: unknown, field: FieldDefinition | undefined): string {
	if (value === null || value === undefined) return "";
	if (Array.isArray(value)) return value.map((item) => textOf(item, field)).join(", ");
	if (value instanceof Date) return value.toISOString();

	const label = field?.options?.find((option) => option.value === String(value))?.label;
	if (label === undefined && typeof value !== "string") return String(value);

	const text = label ?? String(value);

	return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

const quote = (text: string) => (/[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text);

function download(fileName: string, lines: string[][]) {
	const csv = lines.map((line) => line.map(quote).join(",")).join("\r\n");
	const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" }));
	const link = document.createElement("a");

	link.href = url;
	link.download = `${fileName}.csv`;
	link.click();
	URL.revokeObjectURL(url);
}

export const ExportDialog = factory<ExportDialogFactory>((_props) => {
	"use memo";

	const {
		children,
		dataTable,
		selection,
		fetchMatching,
		fileName,
		title,
		rowsLabel,
		selectedLabel,
		matchingLabel,
		columnsLabel,
		downloadLabel,
		cancelLabel,
		errorMessage,
	} = useProps("ExportDialog", defaultProps, _props);

	const scope = useFilterScope();
	const filters = useFilters();
	const [{ locale }] = useFormatSettings();
	const format = (count: number) => formatNumber(count, { locale });

	const { columns, storeColumnsKey } = dataTable;
	const layout = useDataTableColumns({ key: storeColumnsKey, columns });

	const [opened, setOpened] = useState(false);
	const [allRows, setAllRows] = useState(false);
	const [failure, setFailure] = useState<ReactNode>(null);
	const [pending, startTransition] = useTransition();

	const byAccessor = new Map(columns.map((column) => [String(column.accessor), column]));
	const toggled = new Map(layout.columnsToggle.map((item) => [item.accessor, item.toggled]));
	const shown = layout.columnsOrder.flatMap((accessor) => {
		const column = byAccessor.get(accessor);

		return column && !column.hidden && (toggled.get(accessor) ?? true)
			? [
					{
						accessor,
						title: typeof column.title === "string" ? column.title : humanize(accessor),
						field: scope?.fields.find((field) => field.name === accessor),
					},
				]
			: [];
	});

	const { target } = selection;
	const total = selection.total ?? 0;
	const partial =
		"records" in target && target.records.length > 0 && target.records.length < (selection.total ?? Infinity);
	const exportSelected = partial && !allRows;
	const count = exportSelected ? selection.count : total;

	const records = async () => ("records" in target && exportSelected ? target.records : fetchMatching(filters));

	const close = () => {
		if (!pending) setOpened(false);
	};

	const reset = () => {
		setAllRows(false);
		setFailure(null);
	};

	const save = () =>
		startTransition(async () => {
			setFailure(null);

			try {
				const rows = (await records()).map((record) =>
					shown.map(({ accessor, field }) => textOf(readPath(record as object, accessor), field)),
				);

				download(fileName, [shown.map((column) => column.title), ...rows]);
				setOpened(false);
			} catch (error) {
				setFailure(error instanceof Error ? error.message : errorMessage);
			}
		});

	const trigger =
		children &&
		cloneElement(children, {
			onClick: (event: MouseEvent) => {
				children.props.onClick?.(event);
				setOpened(true);
			},
		});

	return (
		<>
			{trigger}
			<Modal
				opened={opened}
				onClose={close}
				onExitTransitionEnd={reset}
				centered
				closeOnClickOutside={!pending}
				closeOnEscape={!pending}
				title={title(count, format(count))}
			>
				<Stack gap="md">
					{partial && (
						<Radio.Group
							label={rowsLabel}
							value={exportSelected ? "selected" : "matching"}
							onChange={(value) => setAllRows(value === "matching")}
						>
							<Stack gap="xs" mt={4}>
								<Radio value="selected" label={selectedLabel(selection.count, format(selection.count))} />
								<Radio value="matching" label={matchingLabel(total, format(total))} />
							</Stack>
						</Radio.Group>
					)}

					<Input.Wrapper label={columnsLabel} labelElement="div">
						<Text size="sm" c="dimmed">
							{shown.map((column) => column.title).join(", ")}
						</Text>
					</Input.Wrapper>

					{failure && (
						<Alert color="danger" variant="light">
							{failure}
						</Alert>
					)}

					<Group justify="flex-end" gap="sm">
						<Button variant="default" onClick={close} disabled={pending}>
							{cancelLabel}
						</Button>
						<Button
							leftSection={<IconDownload size={16} aria-hidden />}
							loading={pending}
							disabled={count === 0 || shown.length === 0}
							onClick={save}
						>
							{downloadLabel}
						</Button>
					</Group>
				</Stack>
			</Modal>
		</>
	);
});

ExportDialog.displayName = "mantine-blocks/ExportDialog";
