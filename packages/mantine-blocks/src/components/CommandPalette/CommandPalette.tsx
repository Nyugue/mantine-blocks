import { Box, type Factory, factory, Group, Highlight, Loader, Text, useProps } from "@mantine/core";
import { createSpotlight, Spotlight, type SpotlightRootProps, useSpotlight } from "@mantine/spotlight";
import { IconCalculator, IconCopy, IconKeyboard, IconSearch, IconVariable } from "@tabler/icons-react";
import { type MouseEvent, type ReactElement, type ReactNode, useState } from "react";
import { formatNumber } from "../../core/format";
import { useRegisteredActions } from "../../hooks/useActions";
import { useShortcut } from "../../hooks/useShortcut";
import { withTrigger } from "../../shared/asyncAction";
import { byGroup } from "../../shared/byGroup";
import { calculate } from "../../shared/calculate";
import { EntityAvatar, type EntityOption, entitySearchDefaults, useEntitySearch } from "../../shared/entitySearch";
import { linkRoot } from "../../shared/linkRoot";
import { useShortcutsDialog } from "../../shared/shortcuts";
import { useBlocksSettings, useFormatSettings } from "../../theme/BlocksProvider";
import { type Shortcut, ShortcutHint } from "../ShortcutHint/ShortcutHint";
import type { SidebarNavItem, SidebarNavSection } from "../SidebarNav/SidebarNav";

export interface CalculatorVariable {
	/** Typed after `@`, such as `invoice.total` */
	name: string;
	value: number;
	/** Where the value comes from, such as the record it's on */
	description?: string;
}

export interface CommandPaletteRecord extends EntityOption {
	/** Opens this page through the provider's `linkComponent`, in place of `onSelectRecord` */
	href?: string;
}

export interface CommandPaletteProps
	extends Omit<SpotlightRootProps, "store" | "query" | "onQueryChange" | "children" | "shortcut"> {
	/** A trigger, such as a search button in the header, which opens the palette on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** The same sections as `SidebarNav`, listed as places to go */
	navigation?: SidebarNavSection[];
	/** Opens the palette. `null` leaves opening to the trigger. @default "mod+K" */
	shortcut?: Shortcut | null;
	/** Placeholder and accessible name of the search @default "Search or run a command" */
	placeholder?: string;
	/** Heads the places from `navigation` @default "Go to" */
	navigationLabel?: string;
	/** Between the keys of a place's `shortcut` @default "then" */
	thenLabel?: string;
	/** Describes the palette's shortcut in the shortcuts dialog @default "Open the command palette" */
	shortcutDescription?: string;
	/** Opens the `ShortcutsDialog`, listed while one is mounted @default "Keyboard shortcuts" */
	shortcutsLabel?: string;
	/** Finds records for the typed text, usually through your API, and lists them first */
	search?: (query: string) => Promise<CommandPaletteRecord[]>;
	/** Listed before anything is typed */
	recents?: CommandPaletteRecord[];
	/** Runs when a record without an `href` is picked, such as to open it */
	onSelectRecord?: (record: CommandPaletteRecord) => void;
	/** Draws a record's row, in place of its avatar, name, description and status */
	renderRecord?: (record: CommandPaletteRecord, state: { query: string }) => ReactNode;
	/** Heads the records that `search` finds @default "Records" */
	recordsLabel?: string;
	/** @default "Recent" */
	recentLabel?: string;
	/** @default "Searching" */
	searchingLabel?: string;
	/** @default (query) => `Nothing matches "${query}"` */
	nothingFoundLabel?: (query: string) => string;
	/** Turns a search that starts with `=` into a calculation, whose result Enter copies */
	withCalculator?: boolean;
	/** Values a calculation can use, typed as `@name`, such as amounts on the page */
	variables?: CalculatorVariable[];
	/** Heads the calculation, and lists the calculator as a command @default "Calculator" */
	calculatorLabel?: string;
	/** Shown until the calculation is complete @default "Type a calculation with +, −, *, / and parentheses" */
	calculatorHint?: string;
	/** @default "Copy the result" */
	copyResultLabel?: string;
	/** @default "Couldn't copy the result" */
	copyFailedLabel?: string;
	/** Heads the variables that match what's typed after `@` @default "Variables" */
	variablesLabel?: string;
	/** @default (name) => `No variable is called @${name}` */
	unknownVariableLabel?: (name: string) => string;
}

export type CommandPaletteFactory = Factory<{
	props: CommandPaletteProps;
}>;

const defaultProps = {
	shortcut: "mod+K",
	placeholder: "Search or run a command",
	navigationLabel: "Go to",
	thenLabel: "then",
	shortcutDescription: "Open the command palette",
	shortcutsLabel: "Keyboard shortcuts",
	recordsLabel: "Records",
	recentLabel: entitySearchDefaults.recentLabel,
	searchingLabel: entitySearchDefaults.searchingLabel,
	nothingFoundLabel: entitySearchDefaults.nothingFoundLabel,
	calculatorLabel: "Calculator",
	calculatorHint: "Type a calculation with +, −, *, / and parentheses",
	copyResultLabel: "Copy the result",
	copyFailedLabel: "Couldn't copy the result",
	variablesLabel: "Variables",
	unknownVariableLabel: (name: string) => `No variable is called @${name}`,
} satisfies Partial<CommandPaletteProps>;

const links = (items: SidebarNavItem[], parents: string[]): { item: SidebarNavItem; parents: string[] }[] =>
	items.flatMap((item) => {
		if (item.items) {
			return links(item.items, [...parents, item.label]);
		}

		return item.href ? [{ item, parents }] : [];
	});

const matches = (query: string, ...texts: (string | string[] | undefined)[]) => {
	const haystack = texts.flat().join(" ").toLowerCase();

	return query
		.toLowerCase()
		.split(/\s+/)
		.every((word) => haystack.includes(word));
};

const searchNothing = async (): Promise<CommandPaletteRecord[]> => [];

const descriptionStyle = {
	color: "var(--action-description-color, var(--mantine-color-dimmed))",
	opacity: "var(--action-description-opacity, 1)",
};

const nothingHidden = new Set<string>();

const noVariables: CalculatorVariable[] = [];

const variableBeingTyped = (query: string) => {
	const token = /@([\w.]*)$/.exec(query);

	if (token) {
		return { start: token.index, prefix: (token[1] ?? "").toLowerCase() };
	}

	return /[=+\-*/(×÷−]\s*$/.test(query) ? { start: query.length, prefix: "" } : undefined;
};

export const CommandPalette = factory<CommandPaletteFactory>((_props) => {
	"use memo";

	const {
		children,
		navigation,
		shortcut,
		placeholder,
		navigationLabel,
		thenLabel,
		shortcutDescription,
		shortcutsLabel,
		search,
		recents,
		onSelectRecord,
		renderRecord,
		recordsLabel,
		recentLabel,
		searchingLabel,
		nothingFoundLabel,
		withCalculator,
		variables = noVariables,
		calculatorLabel,
		calculatorHint,
		copyResultLabel,
		copyFailedLabel,
		variablesLabel,
		unknownVariableLabel,
		...others
	} = useProps("CommandPalette", defaultProps, _props);

	const isCalculation = (query: string) => withCalculator === true && query.trimStart().startsWith("=");

	const [[store, spotlight]] = useState(createSpotlight);
	const [copyFailedFor, setCopyFailedFor] = useState<string>();

	const records = useEntitySearch(
		(query) => (isCalculation(query) || !search ? searchNothing() : search(query)),
		recents,
		nothingHidden,
	);
	const [{ locale }] = useFormatSettings();
	const { linkComponent: Link } = useBlocksSettings();
	const { actions, running, run } = useRegisteredActions();
	const dialog = useShortcutsDialog();
	const { selected } = useSpotlight(store);

	useShortcut(shortcut, spotlight.open, { description: shortcutDescription });

	const { trimmed, options, loading, showingRecents } = records;
	const searching = search !== undefined && loading && !showingRecents;

	const calculating = isCalculation(records.query);
	const calculation = calculating
		? calculate(records.query.trimStart().slice(1), new Map(variables.map(({ name, value }) => [name, value])))
		: undefined;
	const result =
		calculation && "value" in calculation ? Number(calculation.value.toPrecision(15)).toString() : undefined;
	const typing = calculating ? variableBeingTyped(records.query) : undefined;
	const suggestions = typing
		? variables.filter(
				({ name }) => name.toLowerCase().startsWith(typing.prefix) && name.toLowerCase() !== typing.prefix,
			)
		: noVariables;

	const copyResult = (text: string) =>
		navigator.clipboard.writeText(text).then(spotlight.close, () => setCopyFailedFor(records.query));

	const insertVariable = (name: string) =>
		typing && records.changeQuery(`${records.query.slice(0, typing.start)}@${name} `);

	const firstRecord = selected === -1 && !calculating ? options[0] : undefined;

	const places = (navigation ?? []).flatMap((section) =>
		links(section.items, []).filter(({ item, parents }) =>
			matches(trimmed, item.label, section.label, parents, item.keywords),
		),
	);
	const groups = byGroup(
		actions.filter((action) => matches(trimmed, action.label, action.description, action.group, action.keywords)),
	);
	const withDialog = dialog !== null && matches(trimmed, shortcutsLabel);
	const withCalculatorCommand =
		withCalculator === true && !calculating && trimmed !== "" && matches(trimmed, calculatorLabel);

	return (
		<>
			{withTrigger(children, spotlight.open)}
			<Spotlight.Root
				store={store}
				query={records.query}
				onQueryChange={records.changeQuery}
				shortcut={null}
				{...others}
			>
				<Spotlight.Search
					placeholder={placeholder}
					aria-label={placeholder}
					leftSection={<IconSearch size="1em" aria-hidden />}
					onKeyDown={(event) => {
						if (event.key !== "Enter" || event.nativeEvent.isComposing) {
							return;
						}

						if (result !== undefined && selected === -1) {
							void copyResult(result);
						}
					}}
				/>
				<Spotlight.ActionsList>
					{calculating && (
						<Spotlight.ActionsGroup label={calculatorLabel}>
							{result === undefined ? (
								<Spotlight.Action
									disabled
									label={
										calculation && "unknown" in calculation && suggestions.length === 0
											? unknownVariableLabel(calculation.unknown)
											: calculatorHint
									}
									leftSection={<IconCalculator size="1em" aria-hidden />}
								/>
							) : (
								<Spotlight.Action
									label={result}
									description={copyFailedFor === records.query ? copyFailedLabel : copyResultLabel}
									leftSection={<IconCopy size="1em" aria-hidden />}
									rightSection={<ShortcutHint keys="Enter" />}
									data-selected={selected === -1 || undefined}
									aria-live="polite"
									closeSpotlightOnTrigger={false}
									onClick={() => void copyResult(result)}
								/>
							)}
						</Spotlight.ActionsGroup>
					)}

					{suggestions.length > 0 && (
						<Spotlight.ActionsGroup label={variablesLabel}>
							{suggestions.map((variable) => (
								<Spotlight.Action
									key={variable.name}
									label={`@${variable.name}`}
									description={variable.description}
									leftSection={<IconVariable size="1em" aria-hidden />}
									rightSection={
										<Text size="xs" c="dimmed">
											{formatNumber(variable.value, { locale })}
										</Text>
									}
									closeSpotlightOnTrigger={false}
									onClick={() => insertVariable(variable.name)}
								/>
							))}
						</Spotlight.ActionsGroup>
					)}

					{options.length > 0 && (
						<Spotlight.ActionsGroup label={showingRecents ? recentLabel : recordsLabel}>
							{options.map((record) => (
								<Spotlight.Action
									key={record.href ?? record.id}
									data-selected={record === firstRecord || undefined}
									{...{ renderRoot: linkRoot(Link, record) }}
									onClick={record.href === undefined ? () => onSelectRecord?.(record) : undefined}
								>
									{renderRecord ? (
										renderRecord(record, { query: trimmed })
									) : (
										<Group gap="sm" wrap="nowrap" w="100%">
											<EntityAvatar entity={record} size="sm" />
											<Box miw={0} flex={1}>
												<Highlight highlight={trimmed} size="sm" truncate>
													{record.name}
												</Highlight>
												{record.description && (
													<Text size="xs" truncate style={descriptionStyle}>
														{record.description}
													</Text>
												)}
											</Box>
											{record.status}
										</Group>
									)}
								</Spotlight.Action>
							))}
						</Spotlight.ActionsGroup>
					)}

					{searching && !calculating && options.length === 0 && (
						<Group gap="xs" justify="center" py="sm">
							<Loader size="xs" />
							<Text size="sm" c="dimmed">
								{searchingLabel}
							</Text>
						</Group>
					)}

					{places.length > 0 && !calculating && (
						<Spotlight.ActionsGroup label={navigationLabel}>
							{places.map(({ item, parents }) => (
								<Spotlight.Action
									key={item.href}
									label={item.label}
									description={parents.join(" › ") || undefined}
									leftSection={item.icon}
									rightSection={item.shortcut && <ShortcutHint keys={item.shortcut} separator={thenLabel} />}
									{...{ renderRoot: linkRoot(Link, item) }}
								/>
							))}
						</Spotlight.ActionsGroup>
					)}

					{withCalculatorCommand && (
						<Spotlight.Action
							label={calculatorLabel}
							leftSection={<IconCalculator size="1em" aria-hidden />}
							closeSpotlightOnTrigger={false}
							onClick={() => records.changeQuery("= ")}
						/>
					)}

					{!calculating &&
						groups.map(([group, entries]) => {
							const items = entries.map((action) => (
								<Spotlight.Action
									key={action.id}
									label={action.label}
									description={typeof action.disabledReason === "string" ? action.disabledReason : action.description}
									leftSection={action.icon}
									rightSection={
										running.has(action.id) ? (
											<Loader size="xs" />
										) : (
											action.shortcut && <ShortcutHint keys={action.shortcut} />
										)
									}
									disabled={Boolean(action.disabledReason)}
									c={action.disabledReason ? "dimmed" : undefined}
									{...{ renderRoot: linkRoot(Link, action) }}
									onClick={action.href === undefined ? () => run(action.id) : undefined}
								/>
							));

							return group ? (
								<Spotlight.ActionsGroup key={group} label={group}>
									{items}
								</Spotlight.ActionsGroup>
							) : (
								items
							);
						})}

					{withDialog && (
						<Spotlight.Action
							label={shortcutsLabel}
							leftSection={<IconKeyboard size="1em" aria-hidden />}
							rightSection={dialog.shortcut && <ShortcutHint keys={dialog.shortcut} />}
							onClick={dialog.open}
						/>
					)}

					{!calculating &&
						options.length === 0 &&
						!searching &&
						places.length === 0 &&
						groups.length === 0 &&
						!withDialog &&
						!withCalculatorCommand && <Spotlight.Empty>{nothingFoundLabel(trimmed)}</Spotlight.Empty>}
				</Spotlight.ActionsList>
			</Spotlight.Root>
		</>
	);
});

CommandPalette.displayName = "mantine-blocks/CommandPalette";
