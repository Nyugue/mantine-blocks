import {
	Alert,
	Box,
	Button,
	type Factory,
	Group,
	genericFactory,
	Modal,
	Select,
	Stack,
	type StylesApiProps,
	Table,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconArrowRight } from "@tabler/icons-react";
import { type MouseEvent, type ReactElement, type ReactNode, useState } from "react";
import { fieldLabel as labelOf } from "../../core/filters";
import { formatNumber } from "../../core/format";
import { readPath } from "../../core/path";
import type { RecordSelection, SelectionTarget } from "../../hooks/useRecordSelection";
import { useAsyncAction, withTrigger } from "../../shared/asyncAction";
import { type DialogStateProps, useDialogState } from "../../shared/dialogState";
import { blank, useFieldTypes } from "../../shared/fieldTypes";
import { useFilterScope } from "../../shared/filterScope";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { FieldValue } from "../FieldValue/FieldValue";

export type BulkEditorStylesNames = "body" | "controls" | "preview" | "error" | "actions";

export interface BulkEditorProps<Row = unknown> extends DialogStateProps, StylesApiProps<BulkEditorFactory> {
	/** The trigger, usually a button, which opens the editor on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** Accessible name of the close button @default "Close" */
	closeLabel?: string;
	/** From `useRecordSelection` */
	selection: Pick<RecordSelection<Row>, "count" | "props" | "target" | "clear">;
	/** Names of the scope's fields it can change, each holding a single value */
	fields: string[];
	/** Names each record in the preview of the change */
	recordLabel?: (record: Row) => string;
	/** Runs on apply, with the records that change or everything that matches. The editor stays open while it runs and shows the error if it throws. */
	onApply: (change: { field: string; value: unknown; target: SelectionTarget<Row> }) => unknown;
	/** @default (count, formatted) => `Edit ${formatted} selected` */
	title?: (count: number, formatted: string) => ReactNode;
	/** @default (count, formatted) => `Update ${formatted}` */
	applyLabel?: (count: number, formatted: string) => string;
	/** @default "Field" */
	fieldLabel?: string;
	/** @default "New value" */
	valueLabel?: string;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** @default (count, formatted) => `${formatted} already ${count === 1 ? "has" : "have"} this value` */
	unchangedLabel?: (count: number, formatted: string) => string;
	/** Follows the preview when more records change than it shows @default (count, formatted) => `And ${formatted} more` */
	moreLabel?: (count: number, formatted: string) => string;
	/** Shown when `onApply` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type BulkEditorFactory = Factory<{
	props: BulkEditorProps;
	stylesNames: BulkEditorStylesNames;
	signature: <Row>(props: BulkEditorProps<Row>) => React.JSX.Element;
}>;

const defaultProps = {
	title: (_: number, formatted: string) => `Edit ${formatted} selected`,
	applyLabel: (_: number, formatted: string) => `Update ${formatted}`,
	fieldLabel: "Field",
	valueLabel: "New value",
	cancelLabel: "Cancel",
	unchangedLabel: (count: number, formatted: string) =>
		`${formatted} already ${count === 1 ? "has" : "have"} this value`,
	moreLabel: (_: number, formatted: string) => `And ${formatted} more`,
	closeLabel: "Close",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<BulkEditorProps>;

const previewSize = 5;

export const BulkEditor = genericFactory<BulkEditorFactory>(<Row,>(_props: BulkEditorProps<Row>) => {
	"use memo";

	const props = useProps("BulkEditor", defaultProps, _props);
	const {
		children,
		selection,
		fields,
		recordLabel,
		onApply,
		title,
		applyLabel,
		fieldLabel,
		valueLabel,
		cancelLabel,
		unchangedLabel,
		moreLabel,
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

	const getStyles = useStyles<BulkEditorFactory>({
		name: "BulkEditor",
		classes: {},
		props: props as unknown as BulkEditorProps,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });
	const [picked, setPicked] = useState<string | null>(null);
	const [value, setValue] = useState<unknown>(null);

	const scope = useFilterScope();
	const fieldType = useFieldTypes();
	const [{ locale }] = useFormatSettings();
	const format = (count: number) => formatNumber(count, { locale });

	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);

	const name = picked ?? fields[0] ?? "";
	const choices = fields.flatMap((candidate) => scope?.fields.find((field) => field.name === candidate) ?? []);
	const field = choices.find((candidate) => candidate.name === name);
	const type = field && fieldType(field.type);
	const Input = type?.input;

	const ready = !blank(value);
	const records = selection.props.selectedRecords;
	const changing = ready ? records.filter((record) => String(readPath(record, name)) !== String(value)) : [];

	const unchanged = ready && "records" in selection.target ? records.length - changing.length : 0;
	const count = selection.count - unchanged;

	const preview = changing.slice(0, previewSize);
	const more = preview.length > 0 ? count - preview.length : 0;

	const close = () => {
		if (!pending) {
			setOpened(false);
		}
	};

	const reset = () => {
		setPicked(null);
		setValue(null);
		clearFailure();
	};

	const apply = () =>
		run(async () => {
			await onApply({
				field: name,
				value,
				target: "records" in selection.target ? { records: changing } : selection.target,
			});
			setOpened(false);
			selection.clear();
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
				size="lg"
				closeOnClickOutside={!pending}
				closeOnEscape={!pending}
				title={title(selection.count, format(selection.count))}
			>
				<Stack gap="md" {...getStyles("body")}>
					<Group grow align="flex-start" {...getStyles("controls")}>
						<Select
							label={fieldLabel}
							data={choices.map((choice) => ({ value: choice.name, label: labelOf(choice) }))}
							value={name}
							allowDeselect={false}
							onChange={(next) => {
								setPicked(next);
								setValue(null);
							}}
						/>
						{field && Input && (
							<Input key={field.name} field={field} label={valueLabel} value={value} onChange={setValue} />
						)}
					</Group>

					{field && preview.length > 0 && (
						<Table layout="fixed" {...getStyles("preview")}>
							<Table.Tbody>
								{preview.map((record, index) => (
									<Table.Tr key={String(readPath(record, "id") ?? index)}>
										{recordLabel && (
											<Table.Td w="50%">
												<Text size="sm" truncate>
													{recordLabel(record)}
												</Text>
											</Table.Td>
										)}
										<Table.Td>
											<Group gap="xs" wrap="nowrap">
												<Box c="dimmed" td="line-through">
													<FieldValue {...field} value={readPath(record, field.name)} />
												</Box>
												<IconArrowRight size="1em" aria-hidden />
												<FieldValue {...field} value={value} />
											</Group>
										</Table.Td>
									</Table.Tr>
								))}
							</Table.Tbody>
						</Table>
					)}

					{(more > 0 || unchanged > 0) && (
						<Stack gap={0}>
							{more > 0 && (
								<Text size="sm" c="dimmed">
									{moreLabel(more, format(more))}
								</Text>
							)}
							{unchanged > 0 && (
								<Text size="sm" c="dimmed">
									{unchangedLabel(unchanged, format(unchanged))}
								</Text>
							)}
						</Stack>
					)}

					{failure && (
						<Alert color="danger" variant="light" {...getStyles("error")}>
							{failure}
						</Alert>
					)}

					<Group justify="flex-end" gap="sm" {...getStyles("actions")}>
						<Button variant="default" onClick={close} disabled={pending}>
							{cancelLabel}
						</Button>
						<Button loading={pending} disabled={!ready || count === 0} onClick={apply}>
							{applyLabel(count, format(count))}
						</Button>
					</Group>
				</Stack>
			</Modal>
		</>
	);
});

BulkEditor.displayName = "mantine-blocks/BulkEditor";
