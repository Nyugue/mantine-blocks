import {
	Box,
	type BoxProps,
	Center,
	Checkbox,
	type ElementProps,
	type Factory,
	factory,
	Table,
	Text,
	useProps,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { Fragment, type ReactNode } from "react";
import { Locked } from "../../shared/Locked";
import classes from "./PermissionMatrix.module.css";

export interface PermissionMatrixRole {
	id: string;
	name: string;
	/** Keeps the role's permissions as they are, such as the owner's, and says why */
	disabledReason?: ReactNode;
}

export interface PermissionMatrixPermission {
	key: string;
	label: string;
	/** Heads the permissions that share it */
	group?: string;
	description?: ReactNode;
}

/** The keys of the permissions each role has, by role `id` */
export type PermissionMatrixValue = Record<string, string[]>;

export interface PermissionMatrixProps extends BoxProps, ElementProps<"div", "onChange" | "defaultValue" | "value"> {
	/** The columns */
	roles: PermissionMatrixRole[];
	/** The rows, grouped by `group` in the order the groups first appear */
	permissions: PermissionMatrixPermission[];
	value?: PermissionMatrixValue;
	defaultValue?: PermissionMatrixValue;
	onChange?: (value: PermissionMatrixValue) => void;
	readOnly?: boolean;
	/** Heads the permissions' column @default "Permission" */
	permissionLabel?: ReactNode;
	/** Accessible name of a checkbox @default (role, permission) => `${permission}, ${role}` */
	checkboxLabel?: (role: string, permission: string) => string;
}

export type PermissionMatrixFactory = Factory<{
	props: PermissionMatrixProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	permissionLabel: "Permission",
	checkboxLabel: (role: string, permission: string) => `${permission}, ${role}`,
} satisfies Partial<PermissionMatrixProps>;

const noPermissions: PermissionMatrixValue = {};

function byGroup(permissions: PermissionMatrixPermission[]) {
	const groups = new Map<string | undefined, PermissionMatrixPermission[]>();

	for (const permission of permissions)
		groups.set(permission.group, [...(groups.get(permission.group) ?? []), permission]);

	return [...groups];
}

export const PermissionMatrix = factory<PermissionMatrixFactory>((_props) => {
	"use memo";

	const { roles, permissions, value, defaultValue, onChange, readOnly, permissionLabel, checkboxLabel, ...others } =
		useProps("PermissionMatrix", defaultProps, _props);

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
		<Box {...others}>
			<Table.ScrollContainer minWidth={`${12 + roles.length * 7}rem`}>
				<Table>
					<Table.Thead>
						<Table.Tr>
							<Table.Th>{permissionLabel}</Table.Th>
							{roles.map((role) => (
								<Table.Th key={role.id} ta="center">
									{role.disabledReason ? (
										<Center>
											<Locked label={role.name} reason={role.disabledReason} />
										</Center>
									) : (
										role.name
									)}
								</Table.Th>
							))}
						</Table.Tr>
					</Table.Thead>
					<Table.Tbody>
						{byGroup(permissions).map(([group, items]) => (
							<Fragment key={group ?? ""}>
								{group && (
									<Table.Tr className={classes.group}>
										<Table.Th colSpan={roles.length + 1} scope="colgroup">
											{group}
										</Table.Th>
									</Table.Tr>
								)}
								{items.map((permission) => (
									<Table.Tr key={permission.key}>
										<Table.Th scope="row" fw="normal">
											{permission.label}
											{permission.description && (
												<Text size="xs" c="dimmed">
													{permission.description}
												</Text>
											)}
										</Table.Th>
										{roles.map((role) => (
											<Table.Td key={role.id}>
												<Center>
													<Checkbox
														aria-label={checkboxLabel(role.name, permission.label)}
														checked={has(role.id, permission.key)}
														disabled={readOnly || Boolean(role.disabledReason)}
														onChange={() => toggle(role.id, permission.key)}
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

PermissionMatrix.displayName = "mantine-blocks/PermissionMatrix";
