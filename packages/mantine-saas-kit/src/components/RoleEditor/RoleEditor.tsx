import {
	Alert,
	Button,
	type Factory,
	factory,
	Input,
	Stack,
	type StylesApiProps,
	Text,
	Textarea,
	TextInput,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconLock, IconPlus } from "@tabler/icons-react";
import { type DialogStateProps, useAsyncAction, useDialogState } from "mantine-blocks";
import { type MouseEvent, type ReactElement, type ReactNode, useId, useRef, useState } from "react";
import { CheckMatrix } from "../../shared/CheckMatrix";
import matrixClasses from "../../shared/CheckMatrix.module.css";
import { DialogFrame } from "../../shared/DialogFrame";
import { SearchInput, useListSearch } from "../../shared/search";
import type { PermissionMatrixPermission } from "../PermissionMatrix/PermissionMatrix";

export interface RoleDraft {
	name: string;
	description: string;
	/** The values of the permissions the role has */
	permissions: string[];
}

export type RoleEditorStylesNames = "body" | "fields" | "permissions" | "error" | "actions";

export interface RoleEditorProps extends DialogStateProps, StylesApiProps<RoleEditorFactory> {
	/** The trigger, usually a button, which opens the dialog on click. Without one, and without `opened`, a button labelled with the title opens it. */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** Creates a role, or edits the one in `defaultValues` */
	mode: "create" | "edit";
	/** The permissions a role can have, grouped by `group` */
	permissions: PermissionMatrixPermission[];
	/** The role being edited, or a new role's starting values */
	defaultValues?: RoleDraft;
	/** Saves the role. It may be async: the dialog stays open and pending, and shows the error if it throws. */
	onSubmit: (role: RoleDraft) => unknown;
	/** The roles' names, which this one can't take, whatever their case. In `"edit"` mode, its own saved name stays free. */
	existingNames?: string[];
	/** Shows the role without letting it change, such as a built-in one, and says why */
	readOnlyReason?: ReactNode;
	/** The title in `"create"` mode @default "New role" */
	createTitle?: ReactNode;
	/** The title in `"edit"` mode @default "Edit role" */
	editTitle?: ReactNode;
	/** @default "Name" */
	nameLabel?: string;
	/** @default "Such as Billing manager" */
	namePlaceholder?: string;
	/** @default "Description" */
	descriptionLabel?: string;
	/** @default "What the role is for, so people pick the right one" */
	descriptionPlaceholder?: string;
	/** @default "Permissions" */
	permissionsLabel?: string;
	/** Heads the permissions' column of the matrix @default "Permission" */
	permissionLabel?: string;
	/** Heads the role's column of the matrix while the name is empty @default "New role" */
	newRoleLabel?: string;
	/** Adds a search box over the permissions @default true from 8 permissions */
	searchable?: boolean;
	/** @default "Search permissions" */
	searchPlaceholder?: string;
	/** @default "No permission matches" */
	nothingFoundLabel?: string;
	/** Accessible name of the checkbox that gives or takes every permission of a group @default (group) => `All of ${group}` */
	groupCheckboxLabel?: (group: string) => string;
	/** @default "Give the role a name." */
	nameRequiredMessage?: ReactNode;
	/** @default (name) => `There's already a role called ${name}.` */
	nameTakenMessage?: (name: string) => ReactNode;
	/** @default "Save role" */
	saveLabel?: string;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** Accessible name of the close button @default "Close" */
	closeLabel?: string;
	/** Shown when `onSubmit` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type RoleEditorFactory = Factory<{
	props: RoleEditorProps;
	stylesNames: RoleEditorStylesNames;
}>;

const defaultProps = {
	createTitle: "New role",
	editTitle: "Edit role",
	nameLabel: "Name",
	namePlaceholder: "Such as Billing manager",
	descriptionLabel: "Description",
	descriptionPlaceholder: "What the role is for, so people pick the right one",
	permissionsLabel: "Permissions",
	permissionLabel: "Permission",
	newRoleLabel: "New role",
	searchPlaceholder: "Search permissions",
	nothingFoundLabel: "No permission matches",
	groupCheckboxLabel: (group: string) => `All of ${group}`,
	nameRequiredMessage: "Give the role a name.",
	nameTakenMessage: (name: string) => `There's already a role called ${name}.`,
	saveLabel: "Save role",
	cancelLabel: "Cancel",
	closeLabel: "Close",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<RoleEditorProps>;

const emptyRole: RoleDraft = { name: "", description: "", permissions: [] };
const noNames: string[] = [];
const column = "role";

const matrixStyles = (selector: "table" | "group" | "label" | "description") => ({
	className: matrixClasses[selector] ?? "",
	style: {},
});

const toggled = (permissions: string[], permission: string) =>
	permissions.includes(permission) ? permissions.filter((value) => value !== permission) : [...permissions, permission];

export const RoleEditor = factory<RoleEditorFactory>((_props) => {
	"use memo";

	const props = useProps("RoleEditor", defaultProps, _props);
	const {
		children,
		mode,
		permissions,
		defaultValues,
		onSubmit,
		existingNames = noNames,
		readOnlyReason,
		createTitle,
		editTitle,
		nameLabel,
		namePlaceholder,
		descriptionLabel,
		descriptionPlaceholder,
		permissionsLabel,
		permissionLabel,
		newRoleLabel,
		searchable,
		searchPlaceholder,
		nothingFoundLabel,
		groupCheckboxLabel,
		nameRequiredMessage,
		nameTakenMessage,
		saveLabel,
		cancelLabel,
		closeLabel,
		errorMessage,
		opened: openedProp,
		onOpen,
		onClose,
		classNames,
		styles,
		unstyled,
		vars,
		attributes,
	} = props;

	const getStyles = useStyles<RoleEditorFactory>({
		name: "RoleEditor",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });
	const [draft, setDraft] = useState<RoleDraft | null>(null);
	const [submitted, setSubmitted] = useState(false);

	const formId = useId();
	const nameInput = useRef<HTMLInputElement>(null);

	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);
	const search = useListSearch(
		permissions,
		(permission) => `${permission.label} ${permission.group ?? ""}`,
		searchable,
	);

	const role = draft ?? defaultValues ?? emptyRole;
	const readOnly = Boolean(readOnlyReason);
	const name = role.name.trim();
	const savedName = mode === "edit" && defaultValues ? defaultValues.name.trim().toLowerCase() : null;
	const taken =
		name.toLowerCase() !== savedName &&
		existingNames.some((existing) => existing.trim().toLowerCase() === name.toLowerCase());
	const requiredError = submitted && name === "" ? nameRequiredMessage : undefined;
	const nameError = taken ? nameTakenMessage(name) : requiredError;

	const reset = () => {
		setDraft(null);
		setSubmitted(false);
		search.setQuery("");
		clearFailure();
	};

	const save = () => {
		setSubmitted(true);

		if (readOnly) {
			return;
		}

		if (name === "" || taken) {
			return nameInput.current?.focus();
		}

		run(async () => {
			await onSubmit({ ...role, name, description: role.description.trim() });
			setOpened(false);
		});
	};

	return (
		<DialogFrame
			trigger={children}
			withDefaultTrigger={openedProp === undefined}
			triggerIcon={mode === "create" ? <IconPlus /> : undefined}
			opened={opened}
			onChange={setOpened}
			onExitTransitionEnd={reset}
			size="lg"
			pending={pending}
			title={mode === "create" ? createTitle : editTitle}
			closeLabel={closeLabel}
			cancelLabel={readOnly ? undefined : cancelLabel}
			actions={
				!readOnly && (
					<Button variant="filled" type="submit" form={formId} loading={pending}>
						{saveLabel}
					</Button>
				)
			}
			getStyles={getStyles}
		>
			<form
				id={formId}
				noValidate
				onSubmit={(event) => {
					event.preventDefault();
					save();
				}}
			>
				<Stack gap="md" {...getStyles("body")}>
					{readOnlyReason && (
						<Alert variant="light" color="neutral" icon={<IconLock size="1.1em" aria-hidden />}>
							{readOnlyReason}
						</Alert>
					)}

					<Stack gap="sm" {...getStyles("fields")}>
						<TextInput
							ref={nameInput}
							data-autofocus
							label={nameLabel}
							placeholder={namePlaceholder}
							required
							readOnly={readOnly || pending}
							value={role.name}
							error={nameError}
							onChange={(event) => setDraft({ ...role, name: event.currentTarget.value })}
						/>
						<Textarea
							label={descriptionLabel}
							placeholder={descriptionPlaceholder}
							autosize
							minRows={2}
							readOnly={readOnly || pending}
							value={role.description}
							onChange={(event) => setDraft({ ...role, description: event.currentTarget.value })}
						/>
					</Stack>

					<Input.Wrapper label={permissionsLabel} labelElement="div">
						<Stack gap="xs" {...getStyles("permissions")}>
							{search.searchable && (
								<SearchInput value={search.query} onChange={search.setQuery} placeholder={searchPlaceholder} />
							)}
							{search.matches.length === 0 ? (
								<Text size="sm" c="dimmed" py="xs">
									{nothingFoundLabel}
								</Text>
							) : (
								<CheckMatrix
									rows={search.matches}
									columns={[{ value: column, label: name || newRoleLabel }]}
									rowsLabel={permissionLabel}
									readOnly={readOnly || pending}
									checked={(permission) => role.permissions.includes(permission.value)}
									onToggle={(permission) =>
										setDraft({ ...role, permissions: toggled(role.permissions, permission.value) })
									}
									onToggleGroup={(rows, _column, checked) => {
										const values = new Set(rows.map((permission) => permission.value));
										const others = role.permissions.filter((value) => !values.has(value));

										setDraft({ ...role, permissions: checked ? [...others, ...values] : others });
									}}
									groupCheckboxLabel={(group) => groupCheckboxLabel(group)}
									checkboxLabel={(permission, roleColumn) => `${permission.label}, ${roleColumn.label}`}
									stickyHeader={false}
									getStyles={matrixStyles}
								/>
							)}
						</Stack>
					</Input.Wrapper>

					{failure && (
						<Alert color="danger" variant="light" role="alert" {...getStyles("error")}>
							{failure}
						</Alert>
					)}
				</Stack>
			</form>
		</DialogFrame>
	);
});

RoleEditor.displayName = "mantine-saas-kit/RoleEditor";
