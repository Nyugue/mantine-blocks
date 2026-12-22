import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { useAsyncAction, useWithBorder } from "mantine-blocks";

import { type ReactNode, useOptimistic } from "react";
import { CheckMatrix, cellKey, toggleIn } from "../../shared/CheckMatrix";
import classes from "../../shared/CheckMatrix.module.css";
import type { Role } from "../../shared/members";

export interface PermissionMatrixPermission {
	value: string;
	label: string;
	/** Heads the permissions that share it */
	group?: string;
	description?: ReactNode;
	/** Keeps it as it is for every role, and says why */
	disabledReason?: ReactNode;
}

/** The values of the permissions each role has, by role `value` */
export type PermissionMatrixValue = Record<string, string[]>;

export type PermissionMatrixStylesNames = "root" | "table" | "group" | "label" | "description" | "error";

export interface PermissionMatrixProps
	extends BoxProps,
		StylesApiProps<PermissionMatrixFactory>,
		ElementProps<"div", "onChange" | "defaultValue" | "value"> {
	/** The columns */
	roles: Role[];
	/** The rows, grouped by `group` in the order the groups first appear */
	permissions: PermissionMatrixPermission[];
	value?: PermissionMatrixValue;
	defaultValue?: PermissionMatrixValue;
	/** Saves a change. It may be async: the checkbox shows its new value and stays pending, and goes back and shows the error if it throws. */
	onChange?: (value: PermissionMatrixValue) => unknown;
	readOnly?: boolean;
	/** Frames the table @default true, false inside a `Panel` */
	withBorder?: boolean;
	/** Heads the permissions' column @default "Permission" */
	permissionLabel?: string;
	/** Labels the select that shows one role at a time in a narrow container @default "Role" */
	roleLabel?: string;
	/** Accessible name of a checkbox @default (role, permission) => `${permission}, ${role}` */
	checkboxLabel?: (role: string, permission: string) => string;
	/** Shown when `onChange` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type PermissionMatrixFactory = Factory<{
	props: PermissionMatrixProps;
	ref: HTMLDivElement;
	stylesNames: PermissionMatrixStylesNames;
}>;

const defaultProps = {
	permissionLabel: "Permission",
	roleLabel: "Role",
	checkboxLabel: (role: string, permission: string) => `${permission}, ${role}`,
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<PermissionMatrixProps>;

const noPermissions: PermissionMatrixValue = {};

export const PermissionMatrix = factory<PermissionMatrixFactory>((_props) => {
	"use memo";

	const props = useProps("PermissionMatrix", defaultProps, _props);
	const {
		roles,
		permissions,
		value,
		defaultValue,
		onChange,
		readOnly,
		withBorder: withBorderProp,
		permissionLabel,
		roleLabel,
		checkboxLabel,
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
	const getStyles = useStyles<PermissionMatrixFactory>({
		name: "PermissionMatrix",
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

	const [current, setCurrent] = useUncontrolled({ value, defaultValue, finalValue: noPermissions });
	const [shown, setShown] = useOptimistic(current);

	const withBorder = useWithBorder(withBorderProp);
	const { pending, failure, key, run } = useAsyncAction<string>(errorMessage);

	const toggle = (permission: string, role: string) => {
		const next = toggleIn(shown, role, permission);

		run(
			async () => {
				setShown(next);
				await onChange?.(next);
				setCurrent(next);
			},
			cellKey(permission, role),
		);
	};

	return (
		<Box mod={{ "with-border": withBorder }} {...getStyles("root")} {...others}>
			<CheckMatrix
				rows={permissions}
				columns={roles}
				rowsLabel={permissionLabel}
				columnLabel={roleLabel}
				readOnly={readOnly}
				saving={pending ? key : undefined}
				checked={(permission, role) => shown[role.value]?.includes(permission.value) ?? false}
				onToggle={(permission, role) => toggle(permission.value, role.value)}
				checkboxLabel={(permission, role) => checkboxLabel(role.label, permission.label)}
				getStyles={getStyles}
			/>
			{failure && (
				<Text size="sm" c="danger" role="alert" p="xs" {...getStyles("error")}>
					{failure}
				</Text>
			)}
		</Box>
	);
});

PermissionMatrix.classes = classes;
PermissionMatrix.displayName = "mantine-saas-kit/PermissionMatrix";
