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
	Table,
	Text,
	useProps,
} from "@mantine/core";
import { IconArrowRight } from "@tabler/icons-react";
import { cloneElement, type MouseEvent, type ReactElement, type ReactNode, useState, useTransition } from "react";
import { formatNumber } from "../../core/format";
import { readPath } from "../../core/path";
import type { RecordSelection, SelectionTarget } from "../../hooks/useRecordSelection";
import { TextDisplay, useFieldTypes } from "../../shared/fieldTypes";
import { useFilterScope } from "../../shared/filterScope";
import { useFormatSettings } from "../../theme/BlocksProvider";

export interface BulkEditorProps<Row = unknown> {
	/** The trigger, usually a button, which opens the editor on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** From `useRecordSelection` */
	selection: Pick<RecordSelection<Row>, "count" | "props" | "target" | "clear">;
	/** Names of the scope's fields it can change, each holding a single value */
	fields: string[];
	/** Names each record in the preview of the change */
	recordLabel?: (record: Row) => ReactNode;
	/** Runs on apply, with the records that change or everything that matches. The editor stays open while it runs and shows the error if it throws. */
	onApply: (change: { field: string; value: unknown; target: SelectionTarget<Row> }) => unknown;
	/** @default (count, formatted) => `Edit ${formatted} selected` */
	title?: (count: number, formatted: string) => ReactNode;
	/** @default (count, formatted) => `Update ${formatted}` */
	applyLabel?: (count: number, formatted: string) => ReactNode;
	/** @default "Field" */
	fieldLabel?: ReactNode;
	/** @default "New value" */
	valueLabel?: ReactNode;
	/** @default "Cancel" */
	cancelLabel?: ReactNode;
	/** @default (count, formatted) => `${formatted} already have this value` */
	unchangedLabel?: (count: number, formatted: string) => ReactNode;
	/** Follows the preview when more records change than it shows @default (count, formatted) => `And ${formatted} more` */
	moreLabel?: (count: number, formatted: string) => ReactNode;
	/** Shown when `onApply` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type BulkEditorFactory = Factory<{
	props: BulkEditorProps;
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
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<BulkEditorProps>;

const previewSize = 5;

const blank = (value: unknown) => value === null || value === undefined || value === "";

export const BulkEditor = genericFactory<BulkEditorFactory>(<Row,>(_props: BulkEditorProps<Row>) => {
	"use memo";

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
		errorMessage,
	} = useProps("BulkEditor", defaultProps, _props);

	const scope = useFilterScope();
	const fieldType = useFieldTypes();
	const [{ locale }] = useFormatSettings();
	const format = (count: number) => formatNumber(count, { locale });

	const [opened, setOpened] = useState(false);
	const [picked, setPicked] = useState<string | null>(null);
	const [value, setValue] = useState<unknown>(null);
	const [failure, setFailure] = useState<ReactNode>(null);
	const [pending, startTransition] = useTransition();

	const name = picked ?? fields[0] ?? "";
	const choices = fields.flatMap((candidate) => scope?.fields.find((field) => field.name === candidate) ?? []);
	const field = choices.find((candidate) => candidate.name === name);
	const type = field && fieldType(field.type);
	const Input = type?.input;
	const Display = type?.display ?? TextDisplay;

	const records = selection.props.selectedRecords;
	const changing = blank(value)
		? []
		: records.filter((record) => String(readPath(record as object, name)) !== String(value));
	const unchanged = blank(value) ? 0 : records.length - changing.length;
	const count = selection.count - unchanged;
	const preview = changing.slice(0, previewSize);
	const more = count - preview.length;

	const close = () => {
		if (!pending) setOpened(false);
	};

	const reset = () => {
		setPicked(null);
		setValue(null);
		setFailure(null);
	};

	const apply = () =>
		startTransition(async () => {
			setFailure(null);

			const target = "records" in selection.target ? { records: changing } : selection.target;
			const change = { field: name, value, target };

			try {
				await onApply(change);
				setOpened(false);
				selection.clear();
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
				size="lg"
				closeOnClickOutside={!pending}
				closeOnEscape={!pending}
				title={title(selection.count, format(selection.count))}
			>
				<Stack gap="md">
					<Group grow align="flex-start">
						<Select
							label={fieldLabel}
							data={choices.map((choice) => ({ value: choice.name, label: choice.label }))}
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
						<Table verticalSpacing={6} layout="fixed">
							<Table.Tbody>
								{preview.map((record, index) => (
									<Table.Tr key={String(readPath(record as object, "id") ?? index)}>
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
													<Display value={readPath(record as object, field.name)} field={field} />
												</Box>
												<IconArrowRight size={14} aria-hidden />
												<Display value={value} field={field} />
											</Group>
										</Table.Td>
									</Table.Tr>
								))}
							</Table.Tbody>
						</Table>
					)}

					{(more > 0 || unchanged > 0) && (
						<Stack gap={2}>
							{more > 0 && preview.length > 0 && (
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
						<Alert color="danger" variant="light">
							{failure}
						</Alert>
					)}

					<Group justify="flex-end" gap="sm">
						<Button variant="default" onClick={close} disabled={pending}>
							{cancelLabel}
						</Button>
						<Button loading={pending} disabled={blank(value) || count === 0} onClick={apply}>
							{applyLabel(count, format(count))}
						</Button>
					</Group>
				</Stack>
			</Modal>
		</>
	);
});

BulkEditor.displayName = "mantine-blocks/BulkEditor";
