import {
	Button,
	ComboboxPopover,
	type Factory,
	factory,
	Group,
	Popover,
	type StylesApiProps,
	TextInput,
	useProps,
	useStyles,
} from "@mantine/core";
import { useDebouncedCallback } from "@mantine/hooks";
import { IconAdjustmentsHorizontal, IconPlus, IconSearch } from "@tabler/icons-react";
import { type ReactNode, useCallback, useRef, useState } from "react";
import { conditionOf, type FilterNode, fieldLabel } from "../../core/filters";
import { useShortcut } from "../../hooks/useShortcut";
import { FieldFilter, filterOf, useFieldTypes } from "../../shared/fieldTypes";
import { FilterScopeContext, type Scope, useFilterScope } from "../../shared/filterScope";
import { AddedChipContext, LockedChipContext } from "../../shared/filterShell";
import { AdvancedFilterBuilder } from "../AdvancedFilterBuilder/AdvancedFilterBuilder";
import type { Shortcut } from "../ShortcutHint/ShortcutHint";

export type FilterBarStylesNames = "root" | "search" | "add" | "advanced" | "dropdown" | "clear" | "section";

export interface FilterBarProps extends StylesApiProps<FilterBarFactory> {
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
	__staticSelector?: string;
}

export type FilterBarFactory = Factory<{
	props: FilterBarProps;
	stylesNames: FilterBarStylesNames;
}>;

const defaultProps = {
	searchPlaceholder: "Search",
	addLabel: "Add filter",
	clearAllLabel: "Clear filters",
	advancedLabel: "Advanced",
	lockedLabel: "Locked",
} satisfies Partial<FilterBarProps>;

function LockedChips({ scope }: { scope: Scope | null }) {
	const fieldType = useFieldTypes();

	if (!scope) {
		return null;
	}

	return (
		<>
			<LockedChips scope={scope.parent} />
			<FilterScopeContext value={scope}>
				{scope.fields
					.filter(
						(field) =>
							filterOf(field, fieldType(field.type)) && conditionOf(scope.state.where, field.name) !== undefined,
					)
					.map((field) => (
						<FieldFilter key={field.name} field={field} variant="chip" />
					))}
			</FilterScopeContext>
		</>
	);
}

function topNodes(where: FilterNode | undefined): FilterNode[] {
	if (!where) {
		return [];
	}

	return "and" in where ? where.and : [where];
}

export const FilterBar = factory<FilterBarFactory>((_props) => {
	"use memo";

	const props = useProps("FilterBar", defaultProps, _props);
	const {
		searchPlaceholder,
		searchShortcut,
		addLabel,
		clearAllLabel,
		withAdvanced,
		advancedLabel,
		lockedLabel,
		children,
		__staticSelector,
		classNames,
		styles,
		unstyled,
		vars,
		attributes,
	} = props;

	const getStyles = useStyles<FilterBarFactory>({
		name: ["FilterBar", __staticSelector],
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [added, setAdded] = useState<string | null>(null);

	const searchInput = useRef<HTMLInputElement>(null);

	const closeAdded = useCallback(() => setAdded(null), []);

	const scope = useFilterScope();
	const fieldType = useFieldTypes();

	useShortcut(searchShortcut ?? null, () => searchInput.current?.focus(), { description: searchPlaceholder });

	const search = scope?.state.search ?? "";
	const where = scope?.state.where;

	const [draft, setDraft] = useState(search);
	const [shownSearch, setShownSearch] = useState(search);

	const applySearch = useDebouncedCallback((next: string) => scope?.setState({ ...scope.state, search: next }), 300);

	if (search !== shownSearch) {
		setShownSearch(search);
		setDraft(search);
	}

	const fields = (scope?.fields ?? []).filter((field) => filterOf(field, fieldType(field.type)));
	const shown = (name: string) => name === added || conditionOf(where, name) !== undefined;

	const top = topNodes(where);
	const beyondChips = top.some(
		(node, index) =>
			!("field" in node) || top.findIndex((other) => "field" in other && other.field === node.field) !== index,
	);

	return (
		<Group gap="xs" data-report-hidden {...getStyles("root")}>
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
				{...getStyles("search")}
			/>

			<LockedChipContext value={lockedLabel}>
				<LockedChips scope={scope?.parent ?? null} />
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
						<Button
							variant="default"
							size="xs"
							leftSection={<IconPlus size="1em" aria-hidden />}
							aria-label={addLabel}
							{...getStyles("add")}
						>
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
							{...getStyles("advanced")}
						>
							{advancedLabel}
						</Button>
					</Popover.Target>
					<Popover.Dropdown maw="calc(100vw - 2 * var(--mantine-spacing-md))" {...getStyles("dropdown")}>
						<AdvancedFilterBuilder />
					</Popover.Dropdown>
				</Popover>
			)}

			{(search || where) && (
				<Button variant="subtle" size="xs" onClick={() => scope?.setState({ search: "" })} {...getStyles("clear")}>
					{clearAllLabel}
				</Button>
			)}

			{children && (
				<Group gap="xs" ml="auto" {...getStyles("section")}>
					{children}
				</Group>
			)}
		</Group>
	);
});

FilterBar.displayName = "mantine-blocks/FilterBar";
