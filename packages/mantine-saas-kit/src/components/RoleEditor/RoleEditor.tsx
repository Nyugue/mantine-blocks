import {
	Alert,
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Input,
	Stack,
	type StylesApiProps,
	Textarea,
	TextInput,
	useProps,
	useStyles,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { IconLock } from "@tabler/icons-react";
import { useAsyncAction } from "mantine-blocks";
import { type ReactNode, useState } from "react";
import { PermissionMatrix, type PermissionMatrixPermission } from "../PermissionMatrix/PermissionMatrix";

export interface RoleDraft {
	name: string;
	description: string;
	/** The values of the permissions the role has */
	permissions: string[];
}

export type RoleEditorStylesNames = "root" | "fields" | "permissions" | "error" | "actions";

export interface RoleEditorProps
	extends BoxProps,
		StylesApiProps<RoleEditorFactory>,
		ElementProps<"form", "onChange" | "defaultValue" | "value" | "onSubmit"> {
	/** The permissions a role can have, grouped by `group` */
	permissions: PermissionMatrixPermission[];
	value?: RoleDraft;
	/** The role being edited. Without it, the editor starts a new one. */
	defaultValue?: RoleDraft;
	onChange?: (value: RoleDraft) => void;
	/** Saves the role. It may be async: the editor stays pending and shows the error if it throws. */
	onSave: (role: RoleDraft) => unknown;
	/** Adds a button that leaves without saving */
	onCancel?: () => void;
	/** The other roles' names, which this one can't take, whatever their case */
	existingNames?: string[];
	/** Shows the role without letting it change, such as a built-in one, and says why */
	disabledReason?: ReactNode;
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
	/** Shown when `onSave` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type RoleEditorFactory = Factory<{
	props: RoleEditorProps;
	ref: HTMLFormElement;
	stylesNames: RoleEditorStylesNames;
}>;

const defaultProps = {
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
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<RoleEditorProps>;

const emptyRole: RoleDraft = { name: "", description: "", permissions: [] };
const noNames: string[] = [];
const column = "role";

export const RoleEditor = factory<RoleEditorFactory>((_props) => {
	"use memo";

	const props = useProps("RoleEditor", defaultProps, _props);
	const {
		permissions,
		value,
		defaultValue,
		onChange,
		onSave,
		onCancel,
		existingNames = noNames,
		disabledReason,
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

	const getStyles = useStyles<RoleEditorFactory>({
		name: "RoleEditor",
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

	const [role, setRole] = useUncontrolled({ value, defaultValue, finalValue: emptyRole, onChange });
	const [submitted, setSubmitted] = useState(false);
	const { pending, failure, run } = useAsyncAction(errorMessage);

	const readOnly = Boolean(disabledReason);
	const name = role.name.trim();
	const taken = existingNames.some((existing) => existing.trim().toLowerCase() === name.toLowerCase());
	const nameError = taken ? nameTakenMessage(name) : submitted && name === "" ? nameRequiredMessage : undefined;

	const save = () => {
		setSubmitted(true);
		if (readOnly || name === "" || taken) return;
		run(() => onSave({ ...role, name, description: role.description.trim() }));
	};

	return (
		<Box
			component="form"
			noValidate
			onSubmit={(event) => {
				event.preventDefault();
				save();
			}}
			{...getStyles("root")}
			{...others}
		>
			<Stack gap="md">
				{disabledReason && (
					<Alert variant="light" color="neutral" icon={<IconLock size="1.1em" aria-hidden />}>
						{disabledReason}
					</Alert>
				)}

				<Stack gap="sm" {...getStyles("fields")}>
					<TextInput
						label={nameLabel}
						placeholder={namePlaceholder}
						required
						readOnly={readOnly}
						value={role.name}
						error={nameError}
						onChange={(event) => setRole({ ...role, name: event.currentTarget.value })}
					/>
					<Textarea
						label={descriptionLabel}
						placeholder={descriptionPlaceholder}
						autosize
						minRows={2}
						readOnly={readOnly}
						value={role.description}
						onChange={(event) => setRole({ ...role, description: event.currentTarget.value })}
					/>
				</Stack>

				<Input.Wrapper label={permissionsLabel} labelElement="div">
					<PermissionMatrix
						roles={[{ value: column, label: name || newRoleLabel }]}
						permissions={permissions}
						value={{ [column]: role.permissions }}
						onChange={(next) => setRole({ ...role, permissions: next[column] ?? [] })}
						readOnly={readOnly}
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

				{!readOnly && (
					<Group justify="flex-end" gap="sm" {...getStyles("actions")}>
						{onCancel && (
							<Button variant="default" disabled={pending} onClick={onCancel}>
								{cancelLabel}
							</Button>
						)}
						<Button type="submit" loading={pending}>
							{saveLabel}
						</Button>
					</Group>
				)}
			</Stack>
		</Box>
	);
});

RoleEditor.displayName = "mantine-saas-kit/RoleEditor";
