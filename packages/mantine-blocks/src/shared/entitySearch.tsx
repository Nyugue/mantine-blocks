import {
	Avatar,
	type AvatarProps,
	Box,
	Combobox,
	Group,
	Highlight,
	Loader,
	type MantineColor,
	type MantineSize,
	Text,
} from "@mantine/core";
import { useDebouncedCallback } from "@mantine/hooks";
import { IconPlus } from "@tabler/icons-react";
import { type ReactNode, useRef, useState } from "react";

export interface EntityOption {
	id: string;
	name: string;
	/** A second line, such as an email or an ID */
	description?: ReactNode;
	/** Replaces the initials, for things that aren't people */
	icon?: ReactNode;
	/** A picture in place of the initials, such as a photo or a logo */
	image?: string;
	/** @default a colour picked from the name */
	color?: MantineColor;
	/** Shown at the end of the option, such as a StatusBadge */
	status?: ReactNode;
}

export interface EntitySearchProps {
	/** Finds entities for the typed text, usually through your API */
	search: (query: string) => Promise<EntityOption[]>;
	/** Listed before anything is typed */
	recents?: EntityOption[];
	/** Adds an option that creates the typed text when nothing matches it exactly */
	onCreate?: (query: string) => void;
	/** @default "Recent" */
	recentLabel?: string;
	/** Shown when nothing is typed and there are no recents @default "Type to search" */
	emptyLabel?: string;
	/** @default "Searching" */
	searchingLabel?: string;
	/** @default "Nothing matches "{query}"" */
	nothingFoundLabel?: (query: string) => string;
	/** @default "Create "{query}"" */
	createLabel?: (query: string) => string;
	/** The most options listed at a time, so a search that finds hundreds stays quick @default 50 */
	limit?: number;
}

export const entitySearchDefaults = {
	recentLabel: "Recent",
	emptyLabel: "Type to search",
	searchingLabel: "Searching",
	nothingFoundLabel: (query: string) => `Nothing matches "${query}"`,
	createLabel: (query: string) => `Create "${query}"`,
	limit: 50,
} satisfies Partial<EntitySearchProps>;

export const createValue = "\u0000create";

const noEntities: EntityOption[] = [];

export function EntityAvatar({
	entity,
	size,
	radius,
}: {
	entity: EntityOption;
	size?: AvatarProps["size"];
	radius?: MantineSize;
}) {
	return (
		<Avatar
			size={size}
			radius={radius ?? (entity.icon ? "sm" : "xl")}
			src={entity.image}
			name={entity.icon ? undefined : entity.name}
			color={entity.color ?? "initials"}
		>
			{entity.icon}
		</Avatar>
	);
}

export function useEntitySearch<Option extends EntityOption = EntityOption>(
	search: (query: string) => Promise<Option[]>,
	recents: Option[] = noEntities as Option[],
	hidden: Set<string>,
) {
	const [query, setQuery] = useState("");
	const [results, setResults] = useState<Option[]>([]);
	const [loading, setLoading] = useState(false);

	const latest = useRef(0);

	const run = useDebouncedCallback(async (text: string) => {
		const id = ++latest.current;
		const found = await search(text).catch(() => noEntities as Option[]);

		if (id === latest.current) {
			setResults(found);
			setLoading(false);
		}
	}, 200);

	const changeQuery = (next: string) => {
		setQuery(next);

		if (next.trim() === "") {
			latest.current++;
			setResults([]);
			setLoading(false);
		} else {
			setLoading(true);
			run(next.trim());
		}
	};

	const trimmed = query.trim();
	const showingRecents = trimmed === "";
	const options = (showingRecents ? recents : results).filter((option) => !hidden.has(option.id));

	return {
		query,
		trimmed,
		showingRecents,
		options,
		loading,
		exactMatch: results.some((option) => option.name.toLowerCase() === trimmed.toLowerCase()),
		changeQuery,
		clear: () => setQuery(""),
		find: (id: string) => [...recents, ...results].find((option) => option.id === id),
	};
}

type EntityDropdownProps = Required<Omit<EntitySearchProps, "search" | "recents" | "onCreate">> & {
	entities: ReturnType<typeof useEntitySearch>;
	selected: Set<string>;
	creatable: boolean;
};

export function EntityOptionBody({
	avatar,
	name,
	description,
	highlight,
	children,
}: {
	avatar: ReactNode;
	name: string;
	description?: ReactNode;
	highlight: string;
	children?: ReactNode;
}) {
	return (
		<Group gap="sm" wrap="nowrap">
			{avatar}
			<Box miw={0} flex={1}>
				<Highlight highlight={highlight} inherit truncate>
					{name}
				</Highlight>
				{description && (
					<Text size="detail" c="dimmed" truncate>
						{description}
					</Text>
				)}
			</Box>
			{children}
		</Group>
	);
}

export function EntityDropdown({
	entities,
	selected,
	creatable,
	recentLabel,
	emptyLabel,
	searchingLabel,
	nothingFoundLabel,
	createLabel,
	limit,
}: EntityDropdownProps) {
	const { trimmed, showingRecents, options: found, loading, exactMatch } = entities;
	const options = found.slice(0, limit);

	const option = (entity: EntityOption) => (
		<Combobox.Option key={entity.id} value={entity.id} active={selected.has(entity.id)}>
			<EntityOptionBody
				avatar={<EntityAvatar entity={entity} />}
				name={entity.name}
				description={entity.description}
				highlight={trimmed}
			>
				{entity.status}
			</EntityOptionBody>
		</Combobox.Option>
	);

	const empty = () => {
		if (showingRecents) {
			return emptyLabel;
		}

		if (loading) {
			return (
				<Group gap="xs" justify="center">
					<Loader size="1em" />
					{searchingLabel}
				</Group>
			);
		}

		return nothingFoundLabel(trimmed);
	};

	return (
		<Combobox.Dropdown>
			<Combobox.Options mah="var(--blocks-scroll-height)" style={{ overflowY: "auto" }}>
				{showingRecents && options.length > 0 ? (
					<Combobox.Group label={recentLabel}>{options.map(option)}</Combobox.Group>
				) : (
					options.map(option)
				)}

				{options.length === 0 && <Combobox.Empty>{empty()}</Combobox.Empty>}

				{creatable && !showingRecents && !loading && !exactMatch && (
					<Combobox.Option value={createValue}>
						<Group gap="xs" wrap="nowrap">
							<IconPlus size="1em" aria-hidden />
							<Text inherit truncate>
								{createLabel(trimmed)}
							</Text>
						</Group>
					</Combobox.Option>
				)}
			</Combobox.Options>
		</Combobox.Dropdown>
	);
}
