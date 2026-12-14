import {
	Avatar,
	Box,
	type BoxProps,
	Combobox,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Loader,
	type StylesApiProps,
	Text,
	Tooltip,
	UnstyledButton,
	useCombobox,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconCheck, IconPlus, IconSelector } from "@tabler/icons-react";
import { useAsyncAction } from "mantine-blocks";
import { type ReactNode, useState } from "react";

export interface Workspace {
	id: string;
	name: string;
	logoUrl?: string;
	/** Under the name in the list, such as the plan or the user's role */
	description?: ReactNode;
}

export type WorkspaceSwitcherStylesNames = "root" | "label" | "icon" | "error";

export interface WorkspaceSwitcherProps
	extends BoxProps,
		StylesApiProps<WorkspaceSwitcherFactory>,
		ElementProps<"button", "value" | "defaultValue" | "onChange" | "children"> {
	/** The workspaces the user belongs to */
	workspaces: Workspace[];
	/** The current workspace's id */
	value: string | null;
	/** Switches to the picked workspace. It may be async: the list stays open and pending until it resolves, and shows the error if it throws. */
	onChange: (value: string) => unknown;
	/** Adds a "Create a workspace" entry at the end of the list, which runs it */
	onCreate?: () => void;
	/** Shows the logo only, as `AppFrame` does while its sidebar is collapsed */
	collapsed?: boolean;
	/** Adds a search box over the list @default true from 8 workspaces */
	searchable?: boolean;
	/** Names the list of workspaces for screen readers @default "Workspaces" */
	label?: string;
	/** Shown while no workspace is picked @default "Pick a workspace" */
	placeholder?: string;
	/** @default "Search workspaces" */
	searchPlaceholder?: string;
	/** @default "No workspace matches" */
	nothingFoundLabel?: string;
	/** @default "Create a workspace" */
	createLabel?: string;
	/** Shown when `onChange` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type WorkspaceSwitcherFactory = Factory<{
	props: WorkspaceSwitcherProps;
	ref: HTMLButtonElement;
	stylesNames: WorkspaceSwitcherStylesNames;
}>;

const defaultProps = {
	label: "Workspaces",
	placeholder: "Pick a workspace",
	searchPlaceholder: "Search workspaces",
	nothingFoundLabel: "No workspace matches",
	createLabel: "Create a workspace",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<WorkspaceSwitcherProps>;

const create = "\0create";

function Logo({ workspace }: { workspace?: Workspace }) {
	return <Avatar size="sm" radius="sm" src={workspace?.logoUrl} name={workspace?.name} color="initials" />;
}

export const WorkspaceSwitcher = factory<WorkspaceSwitcherFactory>((_props) => {
	"use memo";

	const props = useProps("WorkspaceSwitcher", defaultProps, _props);
	const {
		workspaces,
		value,
		onChange,
		onCreate,
		collapsed,
		searchable,
		label,
		placeholder,
		searchPlaceholder,
		nothingFoundLabel,
		createLabel,
		errorMessage,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<WorkspaceSwitcherFactory>({
		name: "WorkspaceSwitcher",
		classes: {},
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [search, setSearch] = useState("");
	const [picked, setPicked] = useState<string | null>(null);
	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);
	const withSearch = searchable ?? workspaces.length > 7;

	const combobox = useCombobox({
		onDropdownOpen: () => withSearch && combobox.focusSearchInput(),
		onDropdownClose: () => {
			combobox.resetSelectedOption();
			setSearch("");
			clearFailure();
		},
	});

	const current = workspaces.find(({ id }) => id === value);
	const name = current?.name ?? placeholder;
	const words = search.trim().toLowerCase();
	const matching = workspaces.filter((option) => option.name.toLowerCase().includes(words));

	const pick = (id: string) => {
		if (id === create) {
			combobox.closeDropdown();
			onCreate?.();
			return;
		}

		if (id === value) {
			combobox.closeDropdown();
			return;
		}

		setPicked(id);
		run(async () => {
			await onChange(id);
			combobox.closeDropdown();
		});
	};

	const target = collapsed ? (
		<Tooltip label={name} position="right" disabled={combobox.dropdownOpened}>
			<UnstyledButton
				display="flex"
				mx="auto"
				aria-label={name}
				onClick={() => combobox.toggleDropdown()}
				{...getStyles("root")}
				{...others}
			>
				<Logo workspace={current} />
			</UnstyledButton>
		</Tooltip>
	) : (
		<UnstyledButton w="100%" p={4} onClick={() => combobox.toggleDropdown()} {...getStyles("root")} {...others}>
			<Group gap="sm" wrap="nowrap">
				<Logo workspace={current} />
				<Text size="sm" fw={500} truncate flex={1} {...getStyles("label")}>
					{name}
				</Text>
				<IconSelector size="1em" aria-hidden {...getStyles("icon")} />
			</Group>
		</UnstyledButton>
	);

	return (
		<Combobox
			store={combobox}
			position={collapsed ? "right-start" : "bottom-start"}
			width={collapsed ? 260 : "target"}
			onOptionSubmit={pick}
		>
			<Combobox.Target targetType="button">{target}</Combobox.Target>
			<Combobox.Dropdown>
				{withSearch && (
					<Combobox.Search
						value={search}
						placeholder={searchPlaceholder}
						aria-label={searchPlaceholder}
						onChange={(event) => setSearch(event.currentTarget.value)}
					/>
				)}
				{failure && (
					<Text size="xs" c="danger" role="alert" px="xs" py={4} {...getStyles("error")}>
						{failure}
					</Text>
				)}
				<Combobox.Options aria-label={label} mah={320} style={{ overflowY: "auto" }}>
					{matching.map((entry) => (
						<Combobox.Option key={entry.id} value={entry.id} active={entry.id === value} disabled={pending}>
							<Group gap="sm" wrap="nowrap">
								<Logo workspace={entry} />
								<Box miw={0} flex={1}>
									<Text size="sm" truncate>
										{entry.name}
									</Text>
									{entry.description && (
										<Text size="xs" c="dimmed" truncate>
											{entry.description}
										</Text>
									)}
								</Box>
								{pending && entry.id === picked ? (
									<Loader size="xs" />
								) : (
									entry.id === value && <IconCheck size="1em" aria-hidden />
								)}
							</Group>
						</Combobox.Option>
					))}
					{matching.length === 0 && <Combobox.Empty>{nothingFoundLabel}</Combobox.Empty>}
					{onCreate && (
						<Combobox.Option value={create} disabled={pending}>
							<Group gap="sm" wrap="nowrap">
								<Avatar size="sm" radius="sm" variant="transparent">
									<IconPlus size="1.1em" aria-hidden />
								</Avatar>
								<Text size="sm" truncate flex={1}>
									{createLabel}
								</Text>
							</Group>
						</Combobox.Option>
					)}
				</Combobox.Options>
			</Combobox.Dropdown>
		</Combobox>
	);
});

WorkspaceSwitcher.displayName = "mantine-saas-kit/WorkspaceSwitcher";
