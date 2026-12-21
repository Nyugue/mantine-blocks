import {
	Alert,
	Button,
	type Factory,
	factory,
	Group,
	Input,
	Modal,
	Radio,
	Stack,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconDownload } from "@tabler/icons-react";
import type { DataTableColumn } from "mantine-datatable";
import { type MouseEvent, type ReactElement, type ReactNode, useState } from "react";
import { formatNumber } from "../../core/format";
import { readPath } from "../../core/path";
import type { RecordSelection } from "../../hooks/useRecordSelection";
import { useAsyncAction, withTrigger } from "../../shared/asyncAction";
import { columnTitle, useColumnLayout } from "../../shared/columnLayout";
import { type DialogStateProps, useDialogState } from "../../shared/dialogState";
import { type FilterState, useFilterScope, useFilters } from "../../shared/filterScope";
import { useFormatSettings } from "../../theme/BlocksProvider";

export type ExportDialogStylesNames = "body" | "columns" | "actions";

export interface ExportDialogProps extends DialogStateProps, StylesApiProps<ExportDialogFactory> {
	/** The trigger, usually a button, which opens the dialog on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** Accessible name of the close button @default "Close" */
	closeLabel?: string;
	/** From `useFieldColumns`: the file holds the columns the table shows, in its order */
	dataTable: { columns: DataTableColumn<never>[]; storageKey?: string };
	/** From `useRecordSelection` */
	selection: Pick<RecordSelection, "count" | "total" | "target">;
	/** Returns every record that matches, sorted as the table is. The dialog stays open while it runs and shows the error if it throws. */
	fetchMatching: (matching: FilterState) => unknown[] | Promise<unknown[]>;
	/** Without the `.csv` extension @default "export" */
	fileName?: string;
	/** @default (count, formatted) => `Export ${formatted} ${count === 1 ? "row" : "rows"}` */
	title?: (count: number, formatted: string) => ReactNode;
	/** @default "Rows" */
	rowsLabel?: string;
	/** @default (count, formatted) => `Selected (${formatted})` */
	selectedLabel?: (count: number, formatted: string) => string;
	/** @default (count, formatted) => `All matching (${formatted})` */
	matchingLabel?: (count: number, formatted: string) => string;
	/** Heads the list of columns in the file @default "Columns" */
	columnsLabel?: string;
	/** @default "Download CSV" */
	downloadLabel?: string;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** Shown when `fetchMatching` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type ExportDialogFactory = Factory<{
	props: ExportDialogProps;
	stylesNames: ExportDialogStylesNames;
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
	closeLabel: "Close",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<ExportDialogProps>;

function cell(value: unknown, labels: Map<string, string>): string {
	if (value === null || value === undefined) {
		return "";
	}

	if (Array.isArray(value)) {
		return value.map((item) => cell(item, labels)).join(", ");
	}

	if (value instanceof Date) {
		return value.toISOString();
	}

	const label = labels.get(String(value));

	if (label === undefined && typeof value !== "string") {
		return String(value);
	}

	const text = label ?? String(value);

	return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

const line = (cells: string[]) =>
	`${cells.map((text) => (/[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text)).join(",")}\r\n`;

function download(fileName: string, lines: string[]) {
	const url = URL.createObjectURL(new Blob(["\uFEFF", ...lines], { type: "text/csv;charset=utf-8" }));
	const link = document.createElement("a");

	link.href = url;
	link.download = `${fileName}.csv`;
	link.click();
	URL.revokeObjectURL(url);
}

export const ExportDialog = factory<ExportDialogFactory>((_props) => {
	"use memo";

	const props = useProps("ExportDialog", defaultProps, _props);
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
		closeLabel,
		errorMessage,
		opened: openedProp,
		onOpen,
		onClose,
		classNames,
		styles,
		unstyled,
		vars,
		attributes,
	} = props;

	const getStyles = useStyles<ExportDialogFactory>({
		name: "ExportDialog",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });
	const [allRows, setAllRows] = useState(false);

	const scope = useFilterScope();
	const filters = useFilters();
	const [{ locale }] = useFormatSettings();
	const format = (count: number) => formatNumber(count, { locale });

	const layout = useColumnLayout(dataTable);
	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage, { readOnly: true });

	const shown = layout.effectiveColumns
		.filter((column) => !column.hidden)
		.map((column) => {
			const accessor = String(column.accessor);
			const field = scope?.fields.find((candidate) => candidate.name === accessor);

			return {
				accessor,
				title: columnTitle(column),
				labels: new Map(field?.options?.map(({ value, label }) => [String(value), label] as const)),
			};
		});

	const { target } = selection;
	const total = selection.total ?? 0;
	const partial = "records" in target && selection.count > 0 && selection.count < total;
	const exportSelected = partial && !allRows;
	const count = exportSelected ? selection.count : total;

	const close = () => {
		if (!pending) {
			setOpened(false);
		}
	};

	const reset = () => {
		setAllRows(false);
		clearFailure();
	};

	const save = () =>
		run(async () => {
			const records = "records" in target && exportSelected ? target.records : await fetchMatching(filters);

			download(fileName, [
				line(shown.map((column) => column.title)),
				...records.map((record) => line(shown.map(({ accessor, labels }) => cell(readPath(record, accessor), labels)))),
			]);
			setOpened(false);
		});

	const trigger = withTrigger(children, () => setOpened(true));

	return (
		<>
			{trigger}
			<Modal
				opened={opened}
				closeButtonProps={{ "aria-label": closeLabel }}
				onClose={close}
				onExitTransitionEnd={reset}
				centered
				closeOnClickOutside={!pending}
				closeOnEscape={!pending}
				title={title(count, format(count))}
			>
				<Stack gap="md" {...getStyles("body")}>
					{partial && (
						<Radio.Group
							label={rowsLabel}
							value={exportSelected ? "selected" : "matching"}
							onChange={(value) => setAllRows(value === "matching")}
						>
							<Stack gap="xs" mt="xs">
								<Radio value="selected" label={selectedLabel(selection.count, format(selection.count))} />
								<Radio value="matching" label={matchingLabel(total, format(total))} />
							</Stack>
						</Radio.Group>
					)}

					<Input.Wrapper label={columnsLabel} labelElement="div">
						<Text size="sm" c="dimmed" {...getStyles("columns")}>
							{shown.map((column) => column.title).join(", ")}
						</Text>
					</Input.Wrapper>

					{failure && (
						<Alert color="danger" variant="light">
							{failure}
						</Alert>
					)}

					<Group justify="flex-end" gap="sm" {...getStyles("actions")}>
						<Button onClick={close} disabled={pending}>
							{cancelLabel}
						</Button>
						<Button
							variant="filled"
							leftSection={<IconDownload size="1em" aria-hidden />}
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
