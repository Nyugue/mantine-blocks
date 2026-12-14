import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	type StylesApiProps,
	useProps,
	useStyles,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import type { ReactNode } from "react";
import { CheckMatrix, toggleIn } from "../../shared/CheckMatrix";
import classes from "../../shared/CheckMatrix.module.css";
import type { Role } from "../../shared/members";

export interface PermissionMatrixPermission {
	value: string;
	label: string;
	/** Heads the permissions that share it */
	group?: string;
	description?: ReactNode;
}

/** The values of the permissions each role has, by role `value` */
export type PermissionMatrixValue = Record<string, string[]>;

export type PermissionMatrixStylesNames = "root" | "table" | "group" | "label" | "description";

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
	onChange?: (value: PermissionMatrixValue) => void;
	readOnly?: boolean;
	/** Frames the table @default true */
	withBorder?: boolean;
	/** Heads the permissions' column @default "Permission" */
	permissionLabel?: string;
	/** Accessible name of a checkbox @default (role, permission) => `${permission}, ${role}` */
	checkboxLabel?: (role: string, permission: string) => string;
}

export type PermissionMatrixFactory = Factory<{
	props: PermissionMatrixProps;
	ref: HTMLDivElement;
	stylesNames: PermissionMatrixStylesNames;
}>;

const defaultProps = {
	withBorder: true,
	permissionLabel: "Permission",
	checkboxLabel: (role: string, permission: string) => `${permission}, ${role}`,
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
		withBorder,
		permissionLabel,
		checkboxLabel,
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

	const [current, setCurrent] = useUncontrolled({ value, defaultValue, finalValue: noPermissions, onChange });

	return (
		<Box mod={{ "with-border": withBorder }} {...getStyles("root")} {...others}>
			<CheckMatrix
				rows={permissions}
				columns={roles}
				rowsLabel={permissionLabel}
				readOnly={readOnly}
				checked={(permission, role) => current[role.value]?.includes(permission.value) ?? false}
				onToggle={(permission, role) => setCurrent(toggleIn(current, role.value, permission.value))}
				checkboxLabel={(permission, role) => checkboxLabel(role.label, permission.label)}
				getStyles={getStyles}
			/>
		</Box>
	);
});

PermissionMatrix.classes = classes;
PermissionMatrix.displayName = "mantine-saas-kit/PermissionMatrix";
