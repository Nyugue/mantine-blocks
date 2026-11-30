import {
	ActionIcon,
	Button,
	type ButtonProps,
	Divider,
	type Factory,
	factory,
	Group,
	NavLink,
	Popover,
	Stack,
	Text,
	TextInput,
	useProps,
} from "@mantine/core";
import { IconBookmark, IconChevronDown, IconDeviceFloppy, IconPlus, IconTrash } from "@tabler/icons-react";
import { type DataTableColumn, useDataTableColumns } from "mantine-datatable";
import { type ReactNode, useRef, useState, useTransition } from "react";
import { flushSync } from "react-dom";
import type { FilterNode } from "../../core/filters";
import type { ViewControls, ViewState } from "../../shared/viewState";

export interface ColumnLayout {
	order: string[];
	hidden: string[];
}

export interface SavedViewState extends Pick<ViewState, "search" | "where" | "sort" | "pageSize"> {
	columns?: ColumnLayout;
}

export interface SavedView {
	id: string | number;
	name: string;
	state: SavedViewState;
}

export interface SavedViewsMenuProps extends Omit<ButtonProps, "children"> {
	/** From `useViewState` or `useUrlViewState` */
	view: Pick<ViewControls, "state" | "update" | "reset">;
	/** From `useFieldColumns`, so views also keep the column layout */
	dataTable?: { columns: DataTableColumn<never>[]; storeColumnsKey?: string };
	views: SavedView[];
	/** Saves a new view, or the one with this `id`, and returns its id. The view stays open while it runs and shows the error if it throws. */
	onSave: (view: {
		id?: SavedView["id"];
		name: string;
		state: SavedViewState;
	}) => SavedView["id"] | Promise<SavedView["id"]>;
	/** Shows a delete button on each view */
	onDelete?: (id: SavedView["id"]) => void | Promise<void>;
	/** The view without filters, which resets the list to its defaults @default "All" */
	defaultLabel?: ReactNode;
	/** Follows the name of a view that was changed since it was opened @default "Modified" */
	modifiedLabel?: ReactNode;
	/** @default "Save as new view" */
	saveLabel?: ReactNode;
	/** @default (name) => `Update ${name}` */
	updateLabel?: (name: string) => ReactNode;
	/** @default "Name" */
	nameLabel?: ReactNode;
	/** @default "Cancel" */
	cancelLabel?: ReactNode;
	/** @default "Save" */
	submitLabel?: ReactNode;
	/** Accessible name of a view's delete button @default (name) => `Delete ${name}` */
	deleteLabel?: (name: string) => string;
	/** Shown when `onSave` or `onDelete` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type SavedViewsMenuFactory = Factory<{
	props: SavedViewsMenuProps;
	ref: HTMLButtonElement;
}>;

const defaultProps = {
	defaultLabel: "All",
	modifiedLabel: "Modified",
	saveLabel: "Save as new view",
	updateLabel: (name: string) => `Update ${name}`,
	nameLabel: "Name",
	cancelLabel: "Cancel",
	submitLabel: "Save",
	deleteLabel: (name: string) => `Delete ${name}`,
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<SavedViewsMenuProps>;

const noColumns: DataTableColumn<never>[] = [];

function same(first: unknown, second: unknown): boolean {
	if (first === second) return true;
	if (typeof first !== "object" || typeof second !== "object" || first === null || second === null) return false;

	const keys = (value: object) => Object.entries(value).filter(([, item]) => item !== undefined);
	const firstKeys = keys(first);

	return (
		Array.isArray(first) === Array.isArray(second) &&
		firstKeys.length === keys(second).length &&
		firstKeys.every(([key, item]) => same(item, (second as Record<string, unknown>)[key]))
	);
}

const filtersOf = (where: FilterNode | undefined) =>
	where && (("and" in where && where.and.length === 0) || ("or" in where && where.or.length === 0)) ? undefined : where;

function sameLayout(saved: ColumnLayout, current: ColumnLayout) {
	const common = (order: string[], other: string[]) => order.filter((accessor) => other.includes(accessor));
	const hidden = (layout: ColumnLayout) => common(layout.hidden, current.order).sort();

	return (
		same(common(saved.order, current.order), common(current.order, saved.order)) && same(hidden(saved), hidden(current))
	);
}

const isSame = (saved: SavedViewState, current: SavedViewState) =>
	saved.search === current.search &&
	same(filtersOf(saved.where), filtersOf(current.where)) &&
	same(saved.sort, current.sort) &&
	saved.pageSize === current.pageSize &&
	(!saved.columns || !current.columns || sameLayout(saved.columns, current.columns));

export const SavedViewsMenu = factory<SavedViewsMenuFactory>((_props) => {
	"use memo";

	const {
		view,
		dataTable,
		views,
		onSave,
		onDelete,
		defaultLabel,
		modifiedLabel,
		saveLabel,
		updateLabel,
		nameLabel,
		cancelLabel,
		submitLabel,
		deleteLabel,
		errorMessage,
		...others
	} = useProps("SavedViewsMenu", defaultProps, _props);

	const layout = useDataTableColumns({ key: dataTable?.storeColumnsKey, columns: dataTable?.columns ?? noColumns });

	const [opened, setOpened] = useState(false);
	const [naming, setNaming] = useState(false);
	const [name, setName] = useState("");
	const [failure, setFailure] = useState<ReactNode>(null);
	const [pending, startTransition] = useTransition();
	const nameInput = useRef<HTMLInputElement>(null);

	const current: SavedViewState = {
		search: view.state.search,
		where: view.state.where,
		sort: view.state.sort,
		pageSize: view.state.pageSize,
		columns: dataTable?.storeColumnsKey
			? {
					order: layout.columnsOrder,
					hidden: layout.columnsToggle.filter((item) => !item.toggled).map((item) => item.accessor),
				}
			: undefined,
	};

	const active = views.find((saved) => String(saved.id) === view.state.view);
	const modified = active !== undefined && !isSame(active.state, current);

	const close = () => {
		setOpened(false);
		setNaming(false);
		setName("");
		setFailure(null);
	};

	const open = (saved: SavedView | undefined) => {
		if (saved) {
			const { search, where, sort, pageSize, columns } = saved.state;

			view.update({ search, where, sort, pageSize, page: 1, view: String(saved.id) });

			if (columns) {
				layout.setColumnsOrder(columns.order);
				layout.setColumnsToggle(
					layout.columnsToggle.map((item) => ({ ...item, toggled: !columns.hidden.includes(item.accessor) })),
				);
			}
		} else {
			view.reset();
			layout.resetColumnsOrder();
			layout.resetColumnsToggle();
		}

		close();
	};

	const save = (target: { id?: SavedView["id"]; name: string }) =>
		startTransition(async () => {
			setFailure(null);

			try {
				const id = await onSave({ ...target, state: current });

				view.update({ view: String(id) });
				close();
			} catch (error) {
				setFailure(error instanceof Error ? error.message : errorMessage);
			}
		});

	const remove = (saved: SavedView, deleteView: NonNullable<typeof onDelete>) =>
		startTransition(async () => {
			setFailure(null);

			try {
				await deleteView(saved.id);

				if (saved === active) view.update({ view: undefined });
			} catch (error) {
				setFailure(error instanceof Error ? error.message : errorMessage);
			}
		});

	return (
		<Popover
			opened={opened}
			onChange={(next) => (next ? setOpened(true) : close())}
			position="bottom-end"
			shadow="md"
			width={260}
			trapFocus
		>
			<Popover.Target>
				<Button
					variant="default"
					size="xs"
					leftSection={<IconBookmark size="1em" aria-hidden />}
					rightSection={<IconChevronDown size="1em" aria-hidden />}
					onClick={() => (opened ? close() : setOpened(true))}
					{...others}
				>
					{active?.name ?? defaultLabel}
					{modified && (
						<Text span inherit c="dimmed" fw={400} ml={6}>
							{modifiedLabel}
						</Text>
					)}
				</Button>
			</Popover.Target>

			<Popover.Dropdown p={4}>
				<NavLink component="button" label={defaultLabel} active={!active} onClick={() => open(undefined)} />
				{views.map((saved) => (
					<Group key={saved.id} gap={4} wrap="nowrap">
						<NavLink component="button" label={saved.name} active={saved === active} onClick={() => open(saved)} />
						{onDelete && (
							<ActionIcon
								variant="subtle"
								color="gray"
								aria-label={deleteLabel(saved.name)}
								disabled={pending}
								onClick={() => remove(saved, onDelete)}
							>
								<IconTrash size={16} aria-hidden />
							</ActionIcon>
						)}
					</Group>
				))}

				<Divider my={4} />

				{naming ? (
					<Stack
						component="form"
						gap="xs"
						p="xs"
						onSubmit={(event) => {
							event.preventDefault();
							save({ name: name.trim() });
						}}
					>
						<TextInput
							ref={nameInput}
							size="xs"
							label={nameLabel}
							value={name}
							error={failure}
							onChange={(event) => setName(event.currentTarget.value)}
						/>
						<Group justify="flex-end" gap="xs">
							<Button variant="default" size="xs" onClick={() => setNaming(false)}>
								{cancelLabel}
							</Button>
							<Button type="submit" size="xs" loading={pending} disabled={name.trim() === ""}>
								{submitLabel}
							</Button>
						</Group>
					</Stack>
				) : (
					<>
						{active && modified && (
							<NavLink
								component="button"
								label={updateLabel(active.name)}
								leftSection={<IconDeviceFloppy size={16} aria-hidden />}
								disabled={pending}
								onClick={() => save({ id: active.id, name: active.name })}
							/>
						)}
						<NavLink
							component="button"
							label={saveLabel}
							leftSection={<IconPlus size={16} aria-hidden />}
							onClick={() => {
								flushSync(() => setNaming(true));
								nameInput.current?.focus();
							}}
						/>
						{failure && (
							<Text size="xs" c="danger" px="sm" pb={4}>
								{failure}
							</Text>
						)}
					</>
				)}
			</Popover.Dropdown>
		</Popover>
	);
});

SavedViewsMenu.displayName = "mantine-blocks/SavedViewsMenu";
