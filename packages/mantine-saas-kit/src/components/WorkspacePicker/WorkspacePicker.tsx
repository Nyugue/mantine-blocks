import {
	Anchor,
	Avatar,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Loader,
	NavLink,
	Stack,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconChevronRight, IconPlus } from "@tabler/icons-react";
import { UserChip, useAsyncAction, useBlocksSettings } from "mantine-blocks";
import type { ReactNode } from "react";
import { AuthCard } from "../../shared/AuthCard";
import { ScrollList } from "../../shared/ScrollList";
import { SearchInput, searchThreshold, useListSearch } from "../../shared/search";
import type { Workspace } from "../WorkspaceSwitcher/WorkspaceSwitcher";
import classes from "./WorkspacePicker.module.css";

export type WorkspacePickerStylesNames =
	| "root"
	| "inner"
	| "header"
	| "title"
	| "description"
	| "error"
	| "search"
	| "workspaces"
	| "list"
	| "workspace"
	| "logo"
	| "create"
	| "account"
	| "signOut";

export interface WorkspacePickerProps
	extends BoxProps,
		StylesApiProps<WorkspacePickerFactory>,
		ElementProps<"form", "onSubmit" | "title" | "name"> {
	/** The workspaces the user belongs to, each a row */
	workspaces: Workspace[];
	/** Opens the picked workspace's id. It may be async: its row shows a loader, the others wait, and the card shows the error if it throws. */
	onPick: (id: string) => unknown;
	/** Adds a "Create a workspace" row that links to it, through the provider's `linkComponent` */
	createHref?: string;
	/** Adds a "Create a workspace" row that runs it, such as opening a form */
	onCreate?: () => void;
	/** The account that is signed in */
	email?: string;
	/** The signed-in user's name, shown over `email` and in the avatar's initials */
	name?: string;
	/** Adds a link to sign out and use another account. It may be async: the rows wait and the card shows the error if it throws. */
	onSignOut?: () => unknown;
	/** @default "Pick a workspace" */
	title?: ReactNode;
	description?: ReactNode;
	/** Adds a search box over the workspaces @default true from 8 workspaces */
	searchable?: boolean;
	/** @default "Search workspaces" */
	searchPlaceholder?: string;
	/** @default "No workspace matches" */
	nothingFoundLabel?: string;
	/** @default "Create a workspace" */
	createLabel?: string;
	/** @default "Use another account" */
	signOutLabel?: string;
	/** Shown when a callback throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type WorkspacePickerFactory = Factory<{
	props: WorkspacePickerProps;
	ref: HTMLFormElement;
	stylesNames: WorkspacePickerStylesNames;
}>;

const defaultProps = {
	title: "Pick a workspace",
	searchPlaceholder: "Search workspaces",
	nothingFoundLabel: "No workspace matches",
	createLabel: "Create a workspace",
	signOutLabel: "Use another account",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<WorkspacePickerProps>;

export const WorkspacePicker = factory<WorkspacePickerFactory>((_props) => {
	"use memo";

	const props = useProps("WorkspacePicker", defaultProps, _props);
	const {
		workspaces,
		onPick,
		createHref,
		onCreate,
		email,
		name,
		onSignOut,
		title,
		description,
		searchable,
		searchPlaceholder,
		nothingFoundLabel,
		createLabel,
		signOutLabel,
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

	const getStyles = useStyles<WorkspacePickerFactory>({
		name: "WorkspacePicker",
		classes,
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const { linkComponent: Link } = useBlocksSettings();
	const { pending, failure, key, run } = useAsyncAction<string>(errorMessage);
	const search = useListSearch(
		workspaces,
		(workspace) => `${workspace.name} ${typeof workspace.description === "string" ? workspace.description : ""}`,
		searchable,
	);
	const picking = pending ? key : undefined;
	const account = name ?? email;

	const pick = (id: string) => {
		if (!pending) {
			run(() => onPick(id), id);
		}
	};

	const createIcon = (
		<Avatar size="md" radius="sm" variant="default" {...getStyles("logo")}>
			<IconPlus size="1.1em" aria-hidden />
		</Avatar>
	);

	const row = (workspace: Workspace) => (
		<NavLink
			key={workspace.id}
			component="button"
			label={workspace.name}
			description={workspace.description}
			leftSection={
				<Avatar
					size="md"
					radius="sm"
					src={workspace.image}
					name={workspace.icon ? undefined : workspace.name}
					color={workspace.color ?? "initials"}
					{...getStyles("logo")}
				>
					{workspace.icon}
				</Avatar>
			}
			rightSection={
				<Group gap="xs" wrap="nowrap">
					{workspace.status}
					{picking === workspace.id ? <Loader size="xs" /> : <IconChevronRight size="1em" aria-hidden />}
				</Group>
			}
			disabled={pending && picking !== workspace.id}
			onClick={() => pick(workspace.id)}
			{...getStyles("workspace")}
		/>
	);

	return (
		<AuthCard getStyles={getStyles} title={title} description={description} failure={failure} {...others}>
			<Stack gap="xs" {...getStyles("workspaces")}>
				{search.searchable && (
					<SearchInput
						value={search.query}
						onChange={search.setQuery}
						placeholder={searchPlaceholder}
						{...getStyles("search")}
					/>
				)}

				{search.matches.length === 0 && (
					<Text size="sm" c="dimmed" ta="center" py="xs">
						{nothingFoundLabel}
					</Text>
				)}

				{workspaces.length > searchThreshold ? (
					<ScrollList mah="22rem" gap="xs" {...getStyles("list")}>
						{search.matches.map(row)}
					</ScrollList>
				) : (
					search.matches.map(row)
				)}

				{createHref ? (
					<NavLink
						label={createLabel}
						leftSection={createIcon}
						disabled={pending}
						renderRoot={(root) => <Link {...root} href={createHref} />}
						{...getStyles("create")}
					/>
				) : (
					onCreate && (
						<NavLink
							component="button"
							label={createLabel}
							leftSection={createIcon}
							disabled={pending}
							onClick={onCreate}
							{...getStyles("create")}
						/>
					)
				)}
			</Stack>

			{(account || onSignOut) && (
				<Group justify={account ? "space-between" : "center"} gap="xs" {...getStyles("account")}>
					{account && <UserChip user={{ name: account, email }} withEmail={account !== email} />}
					{onSignOut && (
						<Anchor
							component="button"
							type="button"
							size="sm"
							disabled={pending}
							onClick={() => run(onSignOut)}
							{...getStyles("signOut")}
						>
							{signOutLabel}
						</Anchor>
					)}
				</Group>
			)}
		</AuthCard>
	);
});

WorkspacePicker.classes = classes;
WorkspacePicker.displayName = "mantine-saas-kit/WorkspacePicker";
