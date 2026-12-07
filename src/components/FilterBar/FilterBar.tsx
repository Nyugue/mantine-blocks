import { Button, ComboboxPopover, type Factory, factory, Group, Popover, TextInput, useProps } from "@mantine/core";
import { useDebouncedCallback } from "@mantine/hooks";
import { IconAdjustmentsHorizontal, IconPlus, IconSearch } from "@tabler/icons-react";
import { type ReactNode, useCallback, useRef, useState } from "react";
import { conditionOf, fieldLabel } from "../../core/filters";
import { useShortcut } from "../../hooks/useShortcut";
import { FieldFilter, filterOf, useFieldTypes } from "../../shared/fieldTypes";
import { FilterScopeContext, type Scope, useFilterScope } from "../../shared/filterScope";
import { AddedChipContext, LockedChipContext } from "../../shared/filterShell";
import { AdvancedFilterBuilder } from "../AdvancedFilterBuilder/AdvancedFilterBuilder";
import type { Shortcut } from "../ShortcutHint/ShortcutHint";

export interface FilterBarProps {
	/** Placeholder and accessible name of the search box @default "Search" */
	searchPlaceholder?: string;
	/** Focuses the search, such as `"/"`. The shortcuts dialog describes it with `searchPlaceholder`. */
	searchShortcut?: Shortcut;
	/** @default "Add filter" */
	addLabel?: string;
	/** @default "Clear filters" */
	clearAllLabel?: string;
	/** Adds a button that opens an AdvancedFilterBuilder over the same conditions */
	withAdvanced?: boolean;
	/** @default "Advanced" */
	advancedLabel?: string;
	/** Accessible name of the lock on chips that the scopes around it set @default "Locked" */
	lockedLabel?: string;
	/** Shown at the end of the bar, such as the result count or a saved views menu */
	children?: ReactNode;
}

export type FilterBarFactory = Factory<{
	props: FilterBarProps;
}>;

const defaultProps = {
	searchPlaceholder: "Search",
	addLabel: "Add filter",
	clearAllLabel: "Clear filters",
	advancedLabel: "Advanced",
	lockedLabel: "Locked",
} satisfies Partial<FilterBarProps>;

type Reaches = (field: string) => boolean;

const through =
	(map: Record<string, string> | undefined, reaches: Reaches): Reaches =>
	(field) => {
		const name = map ? map[field] : field;

		return name !== undefined && reaches(name);
	};

function LockedChips({ scope, reaches }: { scope: Scope | null; reaches: Reaches }) {
	const fieldType = useFieldTypes();

	if (!scope) return null;

	return (
		<>
			<LockedChips scope={scope.parent} reaches={through(scope.map, reaches)} />
			<FilterScopeContext value={scope}>
				{scope.fields
					.filter(
						(field) =>
							filterOf(field, fieldType(field.type)) &&
							reaches(field.name) &&
							conditionOf(scope.state.where, field.name) !== undefined,
					)
					.map((field) => (
						<FieldFilter key={field.name} field={field} variant="chip" />
					))}
			</FilterScopeContext>
		</>
	);
}

export const FilterBar = factory<FilterBarFactory>((_props) => {
	"use memo";

	const {
		searchPlaceholder,
		searchShortcut,
		addLabel,
		clearAllLabel,
		withAdvanced,
		advancedLabel,
		lockedLabel,
		children,
	} = useProps("FilterBar", defaultProps, _props);

	const searchInput = useRef<HTMLInputElement>(null);

	useShortcut(searchShortcut ?? null, () => searchInput.current?.focus(), { description: searchPlaceholder });

	const scope = useFilterScope();
	const fieldType = useFieldTypes();

	const search = scope?.state.search ?? "";
	const where = scope?.state.where;

	const [draft, setDraft] = useState(search);
	const [shownSearch, setShownSearch] = useState(search);

	if (search !== shownSearch) {
		setShownSearch(search);
		setDraft(search);
	}

	const applySearch = useDebouncedCallback((next: string) => scope?.setState({ ...scope.state, search: next }), 300);

	const [added, setAdded] = useState<string | null>(null);
	const closeAdded = useCallback(() => setAdded(null), []);

	const fields = (scope?.fields ?? []).filter((field) => filterOf(field, fieldType(field.type)));
	const shown = (name: string) => name === added || conditionOf(where, name) !== undefined;

	const top = !where ? [] : "and" in where ? where.and : [where];
	const beyondChips = top.some(
		(node, index) =>
			!("field" in node) || top.findIndex((other) => "field" in other && other.field === node.field) !== index,
	);

	return (
		<Group gap="xs">
			<TextInput
				ref={searchInput}
				aria-label={searchPlaceholder}
				placeholder={searchPlaceholder}
				leftSection={<IconSearch size="1em" aria-hidden />}
				size="xs"
				value={draft}
				onChange={(event) => {
					setDraft(event.currentTarget.value);
					applySearch(event.currentTarget.value);
				}}
			/>

			<LockedChipContext value={lockedLabel}>
				<LockedChips scope={scope?.parent ?? null} reaches={through(scope?.map, () => true)} />
			</LockedChipContext>

			{fields
				.filter((field) => shown(field.name))
				.map((field) => (
					<AddedChipContext key={field.name} value={field.name === added ? closeAdded : null}>
						<FieldFilter field={field} variant="chip" />
					</AddedChipContext>
				))}

			{fields.some((field) => !shown(field.name)) && (
				<ComboboxPopover
					data={fields
						.filter((field) => !shown(field.name))
						.map((field) => ({ value: field.name, label: fieldLabel(field) }))}
					value={null}
					onOptionSubmit={setAdded}
					comboboxProps={{ returnFocus: false }}
				>
					<ComboboxPopover.Target>
						<Button variant="default" size="xs" leftSection={<IconPlus size="1em" aria-hidden />} aria-label={addLabel}>
							{addLabel}
						</Button>
					</ComboboxPopover.Target>
				</ComboboxPopover>
			)}

			{withAdvanced && (
				<Popover position="bottom-start" shadow="md" trapFocus>
					<Popover.Target>
						<Button
							variant={beyondChips ? "light" : "subtle"}
							size="xs"
							leftSection={<IconAdjustmentsHorizontal size="1em" aria-hidden />}
						>
							{advancedLabel}
						</Button>
					</Popover.Target>
					<Popover.Dropdown maw="calc(100vw - 2 * var(--mantine-spacing-md))">
						<AdvancedFilterBuilder />
					</Popover.Dropdown>
				</Popover>
			)}

			{(search || where) && (
				<Button variant="subtle" size="xs" onClick={() => scope?.setState({ search: "" })}>
					{clearAllLabel}
				</Button>
			)}

			{children && (
				<Group gap="xs" ml="auto">
					{children}
				</Group>
			)}
		</Group>
	);
});

FilterBar.displayName = "mantine-blocks/FilterBar";
