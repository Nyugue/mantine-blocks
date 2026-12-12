import {
	Box,
	type BoxProps,
	Center,
	Checkbox,
	type ElementProps,
	type Factory,
	factory,
	type StylesApiProps,
	Table,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { Fragment, type ReactNode } from "react";
import { byGroup } from "../../shared/byGroup";
import { Locked } from "../../shared/Locked";
import classes from "./PermissionMatrix.module.css";

export interface PermissionMatrixRole {
	value: string;
	label: string;
	/** Keeps the role's permissions as they are, such as the owner's, and says why */
	disabledReason?: ReactNode;
}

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
	roles: PermissionMatrixRole[];
	/** The rows, grouped by `group` in the order the groups first appear */
	permissions: PermissionMatrixPermission[];
	value?: PermissionMatrixValue;
	defaultValue?: PermissionMatrixValue;
	onChange?: (value: PermissionMatrixValue) => void;
	readOnly?: boolean;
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

	const has = (role: string, key: string) => current[role]?.includes(key) ?? false;

	const toggle = (role: string, key: string) =>
		setCurrent({
			...current,
			[role]: has(role, key)
				? (current[role] ?? []).filter((candidate) => candidate !== key)
				: [...(current[role] ?? []), key],
		});

	return (
		<Box {...getStyles("root")} {...others}>
			<Table.ScrollContainer minWidth={`${12 + roles.length * 7}rem`}>
				<Table {...getStyles("table")}>
					<Table.Thead>
						<Table.Tr>
							<Table.Th>{permissionLabel}</Table.Th>
							{roles.map((role) => (
								<Table.Th key={role.value} ta="center">
									{role.disabledReason ? (
										<Center>
											<Locked label={role.label} reason={role.disabledReason} />
										</Center>
									) : (
										role.label
									)}
								</Table.Th>
							))}
						</Table.Tr>
					</Table.Thead>
					<Table.Tbody>
						{byGroup(permissions).map(([group, items]) => (
							<Fragment key={group ?? ""}>
								{group && (
									<Table.Tr {...getStyles("group")}>
										<Table.Th colSpan={roles.length + 1} scope="colgroup">
											{group}
										</Table.Th>
									</Table.Tr>
								)}
								{items.map((permission) => (
									<Table.Tr key={permission.value}>
										<Table.Th scope="row" fw="normal" {...getStyles("label")}>
											{permission.label}
											{permission.description && (
												<Text size="xs" c="dimmed" {...getStyles("description")}>
													{permission.description}
												</Text>
											)}
										</Table.Th>
										{roles.map((role) => (
											<Table.Td key={role.value}>
												<Center>
													<Checkbox
														aria-label={checkboxLabel(role.label, permission.label)}
														checked={has(role.value, permission.value)}
														disabled={readOnly || Boolean(role.disabledReason)}
														onChange={() => toggle(role.value, permission.value)}
													/>
												</Center>
											</Table.Td>
										))}
									</Table.Tr>
								))}
							</Fragment>
						))}
					</Table.Tbody>
				</Table>
			</Table.ScrollContainer>
		</Box>
	);
});

PermissionMatrix.classes = classes;
PermissionMatrix.displayName = "mantine-blocks/PermissionMatrix";
