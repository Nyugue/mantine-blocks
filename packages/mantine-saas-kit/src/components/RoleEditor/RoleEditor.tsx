import {
	Alert,
	Button,
	type Factory,
	factory,
	Group,
	Input,
	Modal,
	Stack,
	type StylesApiProps,
	Textarea,
	TextInput,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconLock } from "@tabler/icons-react";
import { type DialogStateProps, useAsyncAction, useDialogState, withTrigger } from "mantine-blocks";
import { type MouseEvent, type ReactElement, type ReactNode, useId, useState } from "react";
import { PermissionMatrix, type PermissionMatrixPermission } from "../PermissionMatrix/PermissionMatrix";

export interface RoleDraft {
	name: string;
	description: string;
	/** The values of the permissions the role has */
	permissions: string[];
}

export type RoleEditorStylesNames = "body" | "fields" | "permissions" | "error" | "actions";

export interface RoleEditorProps extends DialogStateProps, StylesApiProps<RoleEditorFactory> {
	/** The trigger, usually a button, which opens the dialog on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** Creates a role, or edits the one in `defaultValues` */
	mode: "create" | "edit";
	/** The permissions a role can have, grouped by `group` */
	permissions: PermissionMatrixPermission[];
	/** The role being edited, or a new role's starting values */
	defaultValues?: RoleDraft;
	/** Saves the role. It may be async: the dialog stays open and pending, and shows the error if it throws. */
	onSave: (role: RoleDraft) => unknown;
	/** The roles' names, which this one can't take, whatever their case. In `"edit"` mode, its own saved name stays free. */
	existingNames?: string[];
	/** Shows the role without letting it change, such as a built-in one, and says why */
	disabledReason?: ReactNode;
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
	/** Shown when `onSave` throws something other than an Error @default "That didn't work. Try again." */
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

export const RoleEditor = factory<RoleEditorFactory>((_props) => {
	"use memo";

	const props = useProps("RoleEditor", defaultProps, _props);
	const {
		children,
		mode,
		permissions,
		defaultValues,
		onSave,
		existingNames = noNames,
		disabledReason,
		createTitle,
		editTitle,
		nameLabel,
		namePlaceholder,
		descriptionLabel,
		descriptionPlaceholder,
		permissionsLabel,
		permissionLabel,
		newRoleLabel,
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

	const formId = useId();
	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });
	const [draft, setDraft] = useState<RoleDraft | null>(null);
	const [submitted, setSubmitted] = useState(false);
	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);

	const role = draft ?? defaultValues ?? emptyRole;
	const readOnly = Boolean(disabledReason);
	const name = role.name.trim();
	const savedName = mode === "edit" && defaultValues ? defaultValues.name.trim().toLowerCase() : null;
	const taken =
		name.toLowerCase() !== savedName &&
		existingNames.some((existing) => existing.trim().toLowerCase() === name.toLowerCase());
	const nameError = taken ? nameTakenMessage(name) : submitted && name === "" ? nameRequiredMessage : undefined;

	const reset = () => {
		setDraft(null);
		setSubmitted(false);
		clearFailure();
	};

	const close = () => {
		if (!pending) setOpened(false);
	};

	const save = () => {
		setSubmitted(true);
		if (readOnly || name === "" || taken) return;
		run(async () => {
			await onSave({ ...role, name, description: role.description.trim() });
			setOpened(false);
		});
	};

	return (
		<>
			{withTrigger(children, () => setOpened(true))}
			<Modal.Root opened={opened} onClose={close} onExitTransitionEnd={reset} size="lg">
				<Modal.Overlay />
				<Modal.Content>
					<Modal.Header>
						<Modal.Title>{mode === "create" ? createTitle : editTitle}</Modal.Title>
						<Modal.CloseButton aria-label={closeLabel} />
					</Modal.Header>
					<Modal.Body>
						<form
							id={formId}
							noValidate
							onSubmit={(event) => {
								event.preventDefault();
								save();
							}}
						>
							<Stack gap="md" {...getStyles("body")}>
								{disabledReason && (
									<Alert variant="light" color="neutral" icon={<IconLock size="1.1em" aria-hidden />}>
										{disabledReason}
									</Alert>
								)}

								<Stack gap="sm" {...getStyles("fields")}>
									<TextInput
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
									<PermissionMatrix
										roles={[{ value: column, label: name || newRoleLabel }]}
										permissions={permissions}
										value={{ [column]: role.permissions }}
										onChange={(next) => setDraft({ ...role, permissions: next[column] ?? [] })}
										readOnly={readOnly || pending}
										withBorder={false}
										permissionLabel={permissionLabel}
										{...getStyles("permissions")}
									/>
								</Input.Wrapper>

								{failure && (
									<Alert color="danger" variant="light" role="alert" {...getStyles("error")}>
										{failure}
									</Alert>
								)}
							</Stack>
						</form>
					</Modal.Body>
					{!readOnly && (
						<Modal.Footer>
							<Group justify="flex-end" gap="sm" flex={1} {...getStyles("actions")}>
								<Button variant="default" disabled={pending} onClick={close}>
									{cancelLabel}
								</Button>
								<Button type="submit" form={formId} loading={pending}>
									{saveLabel}
								</Button>
							</Group>
						</Modal.Footer>
					)}
				</Modal.Content>
			</Modal.Root>
		</>
	);
});

RoleEditor.displayName = "mantine-saas-kit/RoleEditor";
