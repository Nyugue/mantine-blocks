import { ActionIcon, type Factory, Group, genericFactory, Tooltip, useProps, VisuallyHidden } from "@mantine/core";
import { DataTable, type DataTableColumn, type DataTableProps, useDataTableColumns } from "mantine-datatable";
import { type ReactNode, type Ref, useState } from "react";
import type { FieldDefinition } from "../../core/filters";
import { displayColumn } from "../../datatable/fieldColumn";
import { useAsyncAction } from "../../shared/asyncAction";
import { useFieldTypes } from "../../shared/fieldTypes";
import { useBlocksSettings } from "../../theme/BlocksProvider";
import type { Tone } from "../../theme/createTheme";
import { ConfirmAction } from "../ConfirmAction/ConfirmAction";
import { PermissionGate } from "../PermissionGate/PermissionGate";

export type RecordTableColumn<Row> = DataTableColumn<Row> & {
	/** Shows each value as this field type does, such as "money" or "date". `render` replaces it. */
	type?: FieldDefinition["type"];
	/** The choices of an enum, which name its values */
	options?: FieldDefinition["options"];
	/** A money column's currency, or how to read it from each record @default the one in `BlocksProvider` */
	currency?: string | ((record: Row) => string);
	/** Shows an enum's values as status badges, with tones from `BlocksProvider`'s `statuses` under this name */
	statusNamespace?: string;
};

export interface RowAction {
	/** In its tooltip, and its accessible name */
	label: string;
	icon: ReactNode;
	tone?: Tone;
	/** May be async: the button shows a loader until it settles, and the error if it throws */
	run?: () => unknown;
	/** Asks first, with this consequence, then runs */
	confirm?: ReactNode;
	/** Makes it a link, through the provider's `linkComponent` */
	href?: string;
	/** Such as "_blank", to open the link in a new tab */
	target?: string;
	/** Disables it and shows why */
	disabledReason?: ReactNode;
}

type WithoutColumns<Props> = Props extends unknown ? Omit<Props, "columns" | "groups"> : never;

export type RecordTableProps<Row = unknown> = WithoutColumns<DataTableProps<Row>> & {
	/** mantine-datatable's columns. A `type` such as "money" or "date" shows values as that field type does, with `options`, `currency` and `statusNamespace` as on a field, unless `render` replaces it. */
	columns: RecordTableColumn<Row>[];
	/** A row's buttons, each `{ label, icon, tone, run, confirm, href, target, disabledReason }`. `run` may be async, and `confirm` asks first with that consequence. Their column shows while a row has one. */
	rowActions?: (record: Row) => (RowAction | false | null | undefined)[];
	/** Shown when an action throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
};

export type RecordTableFactory = Factory<{
	props: RecordTableProps;
	ref: HTMLTableElement;
	signature: <Row>(props: RecordTableProps<Row> & { ref?: Ref<HTMLTableElement> }) => React.JSX.Element;
}>;

const defaultProps = {
	defaultColumnProps: { noWrap: true },
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<RecordTableProps>;

function RowActionButton({ action, errorMessage }: { action: RowAction; errorMessage: ReactNode }) {
	const { linkComponent: Link } = useBlocksSettings();
	const { pending, failure, run } = useAsyncAction(errorMessage);
	const [confirming, setConfirming] = useState(false);

	const { label, icon, tone, run: act, confirm, href, target, disabledReason } = action;

	const button = (
		<ActionIcon
			variant="subtle"
			color={failure ? "danger" : (tone ?? "neutral")}
			aria-label={label}
			loading={pending}
			renderRoot={
				href === undefined
					? undefined
					: (root) => (
							<Link {...root} href={href} target={target} rel={target === "_blank" ? "noreferrer" : undefined} />
						)
			}
			onClick={() => {
				if (confirm !== undefined) setConfirming(true);
				else if (act) run(act);
			}}
		>
			{icon}
		</ActionIcon>
	);

	if (disabledReason) return <PermissionGate disabledReason={disabledReason}>{button}</PermissionGate>;

	return (
		<>
			<Tooltip label={failure ?? label} color={failure ? "danger" : undefined}>
				{button}
			</Tooltip>
			{failure && <VisuallyHidden role="alert">{failure}</VisuallyHidden>}
			{confirm !== undefined && (
				<ConfirmAction
					opened={confirming}
					onClose={() => setConfirming(false)}
					label={label}
					consequence={confirm}
					tone={tone}
					errorMessage={errorMessage}
					onConfirm={async () => {
						await act?.();
					}}
				/>
			)}
		</>
	);
}

const isAction = (action: RowAction | false | null | undefined): action is RowAction => Boolean(action);

export const RecordTable = genericFactory<RecordTableFactory>(<Row,>(_props: RecordTableProps<Row>) => {
	"use memo";

	const { columns, rowActions, errorMessage, storeColumnsKey, ...others } = useProps(
		"RecordTable",
		defaultProps,
		_props,
	);
	const fieldType = useFieldTypes();

	const actionsOf = (record: Row) => rowActions?.(record).filter(isAction) ?? [];
	const withActions = (others.records ?? []).some((record) => actionsOf(record).length > 0);

	const typed = columns.map(({ type, options, currency, statusNamespace, ...column }) => {
		if (type === undefined) return column as DataTableColumn<Row>;

		const name = String(column.accessor);
		const label = typeof column.title === "string" ? column.title : name;
		const field: FieldDefinition = {
			name,
			label,
			type,
			options,
			statusNamespace,
			currency: typeof currency === "string" ? currency : undefined,
		};

		return {
			...displayColumn(field, fieldType(type), typeof currency === "function" ? currency : undefined),
			...column,
		} as DataTableColumn<Row>;
	});

	const layout = useDataTableColumns({ key: rowActions ? storeColumnsKey : undefined, columns: typed });

	if (!rowActions) return <DataTable<Row> {...(others as object)} storeColumnsKey={storeColumnsKey} columns={typed} />;

	return (
		<DataTable<Row>
			{...(others as object)}
			columns={[
				...layout.effectiveColumns,
				{
					accessor: "rowActions",
					title: "",
					textAlign: "right",
					hidden: !withActions,
					render: (record) => (
						<Group gap={4} justify="flex-end" wrap="nowrap">
							{actionsOf(record).map((action) => (
								<RowActionButton key={action.label} action={action} errorMessage={errorMessage} />
							))}
						</Group>
					),
				},
			]}
		/>
	);
});

RecordTable.displayName = "mantine-blocks/RecordTable";
