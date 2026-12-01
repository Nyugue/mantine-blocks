import { Box, type Factory, factory, Group, Highlight, Loader, Text, useProps } from "@mantine/core";
import { createSpotlight, Spotlight, type SpotlightRootProps, useSpotlight } from "@mantine/spotlight";
import { IconKeyboard, IconSearch } from "@tabler/icons-react";
import { type MouseEvent, type ReactElement, type ReactNode, useState } from "react";
import { useRegisteredActions } from "../../hooks/useActions";
import { useShortcut } from "../../hooks/useShortcut";
import type { Action } from "../../shared/actions";
import { withTrigger } from "../../shared/asyncAction";
import { EntityAvatar, type EntityOption, entitySearchDefaults, useEntitySearch } from "../../shared/entitySearch";
import { useShortcutsDialog } from "../../shared/shortcuts";
import { useBlocksSettings } from "../../theme/BlocksProvider";
import { type Shortcut, ShortcutHint } from "../ShortcutHint/ShortcutHint";
import type { SidebarNavItem, SidebarNavSection } from "../SidebarNav/SidebarNav";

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
	/** Describes the palette's shortcut in the shortcuts dialog @default "Open the command palette" */
	shortcutLabel?: string;
	/** Opens the `ShortcutsDialog`, listed while one is mounted @default "Keyboard shortcuts" */
	shortcutsLabel?: string;
	/** Finds records for the typed text, usually through your API, and lists them first */
	search?: (query: string) => Promise<EntityOption[]>;
	/** Listed before anything is typed */
	recents?: EntityOption[];
	/** Runs when a record is picked, such as to open it */
	onSelectRecord?: (record: EntityOption) => void;
	/** Heads the records that `search` finds @default "Records" */
	recordsLabel?: string;
	/** @default "Recent" */
	recentLabel?: string;
	/** @default "Searching" */
	searchingLabel?: ReactNode;
	/** @default (query) => `Nothing matches "${query}"` */
	emptyLabel?: (query: string) => ReactNode;
}

export type CommandPaletteFactory = Factory<{
	props: CommandPaletteProps;
}>;

const defaultProps = {
	shortcut: "mod+K",
	placeholder: "Search or run a command",
	navigationLabel: "Go to",
	shortcutLabel: "Open the command palette",
	shortcutsLabel: "Keyboard shortcuts",
	recordsLabel: "Records",
	recentLabel: entitySearchDefaults.recentLabel,
	searchingLabel: entitySearchDefaults.searchingLabel,
	emptyLabel: entitySearchDefaults.nothingFoundLabel,
} satisfies Partial<CommandPaletteProps>;

const links = (items: SidebarNavItem[]): SidebarNavItem[] =>
	items.flatMap((item) => (item.items ? links(item.items) : item.href ? [item] : []));

const matches = (query: string, ...texts: (string | string[] | undefined)[]) => {
	const haystack = texts.flat().join(" ").toLowerCase();

	return query
		.toLowerCase()
		.split(/\s+/)
		.every((word) => haystack.includes(word));
};

const searchNothing = async () => [];

const descriptionStyle = {
	color: "var(--action-description-color, var(--mantine-color-dimmed))",
	opacity: "var(--action-description-opacity, 1)",
};

const nothingHidden = new Set<string>();

function byGroup(actions: Action[]) {
	const groups = new Map<string | undefined, Action[]>();

	for (const action of actions) groups.set(action.group, [...(groups.get(action.group) ?? []), action]);

	return [...groups];
}

export const CommandPalette = factory<CommandPaletteFactory>((_props) => {
	"use memo";

	const {
		children,
		navigation,
		shortcut,
		placeholder,
		navigationLabel,
		shortcutLabel,
		shortcutsLabel,
		search,
		recents,
		onSelectRecord,
		recordsLabel,
		recentLabel,
		searchingLabel,
		emptyLabel,
		...others
	} = useProps("CommandPalette", defaultProps, _props);

	const [[store, spotlight]] = useState(createSpotlight);
	const records = useEntitySearch(search ?? searchNothing, recents, nothingHidden);
	const { selected } = useSpotlight(store);
	const { linkComponent: Link } = useBlocksSettings();
	const { actions, running, run } = useRegisteredActions();
	const dialog = useShortcutsDialog();

	useShortcut(shortcut, spotlight.open, { description: shortcutLabel });

	const { trimmed, options, loading, showingRecents } = records;
	const searching = search !== undefined && loading && !showingRecents;

	const firstRecord = selected === -1 ? options[0] : undefined;

	const selectRecord = (record: EntityOption) => {
		onSelectRecord?.(record);
		spotlight.close();
	};
	const places = (navigation ?? []).flatMap((section) =>
		links(section.items).filter((item) => matches(trimmed, item.label, section.label)),
	);
	const groups = byGroup(
		actions.filter((action) => matches(trimmed, action.label, action.description, action.group, action.keywords)),
	);
	const withDialog = dialog !== null && matches(trimmed, shortcutsLabel);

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
						if (event.key === "Enter" && firstRecord) selectRecord(firstRecord);
					}}
				/>
				<Spotlight.ActionsList>
					{options.length > 0 && (
						<Spotlight.ActionsGroup label={showingRecents ? recentLabel : recordsLabel}>
							{options.map((record) => (
								<Spotlight.Action
									key={record.id}
									data-selected={record === firstRecord || undefined}
									onClick={() => onSelectRecord?.(record)}
								>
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
								</Spotlight.Action>
							))}
						</Spotlight.ActionsGroup>
					)}

					{searching && options.length === 0 && (
						<Group gap="xs" justify="center" py="sm">
							<Loader size="xs" />
							<Text size="sm" c="dimmed">
								{searchingLabel}
							</Text>
						</Group>
					)}

					{places.length > 0 && (
						<Spotlight.ActionsGroup label={navigationLabel}>
							{places.map((item) => (
								<Spotlight.Action
									key={item.href}
									label={item.label}
									leftSection={item.icon}
									{...{ renderRoot: (root: object) => <Link {...root} href={item.href} /> }}
								/>
							))}
						</Spotlight.ActionsGroup>
					)}

					{groups.map(([group, entries]) => {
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
								onClick={() => run(action.id)}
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

					{options.length === 0 && !searching && places.length === 0 && groups.length === 0 && !withDialog && (
						<Spotlight.Empty>{emptyLabel(trimmed)}</Spotlight.Empty>
					)}
				</Spotlight.ActionsList>
			</Spotlight.Root>
		</>
	);
});

CommandPalette.displayName = "mantine-blocks/CommandPalette";
