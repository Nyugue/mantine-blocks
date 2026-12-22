import {
	ActionIcon,
	Alert,
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	EmptyState,
	type Factory,
	factory,
	type GetStylesApi,
	Grid,
	Group,
	Loader,
	Select,
	Stack,
	type StylesApiProps,
	Text,
	ThemeIcon,
	Tooltip,
	useProps,
	useStyles,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { IconTrash, IconUsersGroup } from "@tabler/icons-react";
import { ConfirmAction, ListRow, Locked, useAsyncAction, useWithBorder } from "mantine-blocks";

import { type FormEvent, type ReactNode, useOptimistic, useState } from "react";
import type { Role } from "../../shared/members";
import { RowList } from "../../shared/RowList";
import { RowSelect } from "../../shared/RowSelect";
import { SearchInput, useListSearch } from "../../shared/search";

/** A group of people at the identity provider */
export interface IdentityGroup {
	/** What the identity provider sends for the group, such as its ID or its name */
	value: string;
	label: string;
	/** Such as "12 people" */
	description?: ReactNode;
}

/** The role a group gives its people */
export interface GroupMapping {
	/** The `value` of one of the groups */
	group: string;
	/** The `value` of one of the roles */
	role: string;
}

export type GroupRoleMappingStylesNames = "root" | "search" | "list" | "row" | "empty" | "error" | "form";

export interface GroupRoleMappingProps
	extends BoxProps,
		StylesApiProps<GroupRoleMappingFactory>,
		ElementProps<"div", "onChange" | "defaultValue" | "value"> {
	/** The identity provider's groups. Those without a mapping are the ones to pick from. */
	groups: IdentityGroup[];
	/** What a group can give. A locked role, such as the owner's, can't be given, and a mapping that has it can't be changed. */
	roles: Role[];
	value?: GroupMapping[];
	defaultValue?: GroupMapping[];
	/** Saves a change. It may be async: the row or the form stays pending, and shows the error if it throws. */
	onChange?: (value: GroupMapping[]) => unknown;
	/** Leaves out the role selects, the remove buttons and the form */
	readOnly?: boolean;
	/** Frames the list @default true, false inside a `Panel` */
	withBorder?: boolean;
	/** Shown while no group is mapped @default "No groups mapped yet" */
	emptyLabel?: ReactNode;
	/** Adds a search box over the mapped groups @default true from 8 mappings */
	searchable?: boolean;
	/** @default "Search groups" */
	searchPlaceholder?: string;
	/** Accessible name of a mapping's role @default (group) => `Role of ${group}` */
	roleSelectLabel?: (group: string) => string;
	/** Names the button and its confirmation @default (group) => `Stop mapping ${group}` */
	removeLabel?: (group: string) => string;
	/** @default "At the next sync, its people lose this role unless another group gives it to them." */
	removeConsequence?: ReactNode;
	/** @default "Group" */
	groupLabel?: string;
	/** @default "Pick a group" */
	groupPlaceholder?: string;
	/** Shown when a search, of the list or of the groups to map, matches no group @default "No group found" */
	nothingFoundMessage?: ReactNode;
	/** @default "Role" */
	roleLabel?: string;
	/** @default "Pick a role" */
	rolePlaceholder?: string;
	/** @default "Map group" */
	addLabel?: string;
	/** Shown when `onChange` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type GroupRoleMappingFactory = Factory<{
	props: GroupRoleMappingProps;
	ref: HTMLDivElement;
	stylesNames: GroupRoleMappingStylesNames;
}>;

const defaultProps = {
	emptyLabel: "No groups mapped yet",
	searchPlaceholder: "Search groups",
	roleSelectLabel: (group: string) => `Role of ${group}`,
	removeLabel: (group: string) => `Stop mapping ${group}`,
	removeConsequence: "At the next sync, its people lose this role unless another group gives it to them.",
	groupLabel: "Group",
	groupPlaceholder: "Pick a group",
	nothingFoundMessage: "No group found",
	roleLabel: "Role",
	rolePlaceholder: "Pick a role",
	addLabel: "Map group",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<GroupRoleMappingProps>;

const noMappings: GroupMapping[] = [];

interface MappingRowProps {
	mapping: GroupMapping;
	group: IdentityGroup | undefined;
	roles: Role[];
	readOnly: boolean | undefined;
	action: ReturnType<typeof useAsyncAction<string>>;
	onRoleChange: (role: string) => void;
	onRemove: () => unknown;
	props: ReturnType<typeof useProps<GroupRoleMappingProps, typeof defaultProps>>;
	getStyles: GetStylesApi<GroupRoleMappingFactory>;
}

function MappingRow({
	mapping,
	group,
	roles,
	readOnly,
	action,
	onRoleChange,
	onRemove,
	props,
	getStyles,
}: MappingRowProps) {
	const { roleSelectLabel, removeLabel, removeConsequence, errorMessage } = props;
	const own = action.key === mapping.group;
	const name = group?.label ?? mapping.group;
	const role = roles.find((candidate) => candidate.value === mapping.role);
	const options = roles.filter((candidate) => !candidate.disabledReason);

	const access = () => {
		if (role?.disabledReason) {
			return <Locked label={role.label} reason={role.disabledReason} />;
		}

		if (readOnly) {
			return <Text size="sm">{role?.label ?? mapping.role}</Text>;
		}

		return (
			<Group gap={4} wrap="nowrap">
				<RowSelect
					data={options}
					value={mapping.role}
					aria-label={roleSelectLabel(name)}
					readOnly={action.pending}
					rightSection={action.pending && own ? <Loader size="xs" /> : undefined}
					onChange={(value) => value !== null && onRoleChange(value)}
				/>
				<ConfirmAction
					label={removeLabel(name)}
					consequence={removeConsequence}
					tone="danger"
					errorMessage={errorMessage}
					onConfirm={onRemove}
				>
					{(open) => (
						<Tooltip label={removeLabel(name)}>
							<ActionIcon aria-label={removeLabel(name)} onClick={open}>
								<IconTrash size="1.1em" aria-hidden />
							</ActionIcon>
						</Tooltip>
					)}
				</ConfirmAction>
			</Group>
		);
	};

	return (
		<Box role="listitem" px="md" py="sm" {...getStyles("row")}>
			<Group gap="sm" style={{ rowGap: "var(--mantine-spacing-xs)" }}>
				<ListRow
					flex="1 1 8rem"
					label={name}
					description={group?.description}
					leftSection={
						<ThemeIcon variant="light" color="neutral" size="lg" radius="md">
							<IconUsersGroup size="1.25em" aria-hidden />
						</ThemeIcon>
					}
				/>
				<Box ml="auto">{access()}</Box>
			</Group>

			{own && action.failure && (
				<Alert color="danger" variant="light" role="alert" mt="xs" p="xs" {...getStyles("error")}>
					{action.failure}
				</Alert>
			)}
		</Box>
	);
}

export const GroupRoleMapping = factory<GroupRoleMappingFactory>((_props) => {
	"use memo";

	const props = useProps("GroupRoleMapping", defaultProps, _props);
	const {
		groups,
		roles,
		value,
		defaultValue,
		onChange,
		readOnly,
		withBorder: withBorderProp,
		emptyLabel,
		searchable,
		searchPlaceholder,
		roleSelectLabel,
		removeLabel,
		removeConsequence,
		groupLabel,
		groupPlaceholder,
		nothingFoundMessage,
		roleLabel,
		rolePlaceholder,
		addLabel,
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
	const getStyles = useStyles<GroupRoleMappingFactory>({
		name: "GroupRoleMapping",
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

	const [current, setCurrent] = useUncontrolled({ value, defaultValue, finalValue: noMappings });
	const [shown, setShown] = useOptimistic(current);
	const [pickedGroup, setPickedGroup] = useState<string | null>(null);
	const [pickedRole, setPickedRole] = useState<string | null>(null);

	const withBorder = useWithBorder(withBorderProp);
	const changing = useAsyncAction<string>(errorMessage);
	const adding = useAsyncAction(errorMessage);

	const mapped = new Set(shown.map((mapping) => mapping.group));
	const unmapped = groups.filter((group) => !mapped.has(group.value));
	const grantable = roles.filter((role) => !role.disabledReason);
	const group = unmapped.some((candidate) => candidate.value === pickedGroup) ? pickedGroup : null;
	const groupLabelOf = (mapping: GroupMapping) =>
		groups.find((candidate) => candidate.value === mapping.group)?.label ?? mapping.group;
	const search = useListSearch(
		shown,
		(mapping) =>
			`${groupLabelOf(mapping)} ${roles.find((candidate) => candidate.value === mapping.role)?.label ?? mapping.role}`,
		searchable,
	);

	const save = async (next: GroupMapping[]) => {
		await onChange?.(next);
		setCurrent(next);
	};

	const changeRole = (mapping: GroupMapping, role: string) => {
		const next = shown.map((other) => (other.group === mapping.group ? { ...other, role } : other));

		changing.run(async () => {
			setShown(next);
			await save(next);
		}, mapping.group);
	};

	const add = (event: FormEvent) => {
		event.preventDefault();

		if (group === null || pickedRole === null) {
			return;
		}

		adding.run(async () => {
			await save([...shown, { group, role: pickedRole }]);
			setPickedGroup(null);
			setPickedRole(null);
		});
	};

	return (
		<Box {...getStyles("root")} {...others}>
			<Stack gap="md">
				{!readOnly && unmapped.length > 0 && (
					<Box component="form" noValidate onSubmit={add} {...getStyles("form")}>
						<Grid gap="sm" align="flex-start">
							<Grid.Col span={{ base: 12, sm: 7 }}>
								<Select
									label={groupLabel}
									placeholder={groupPlaceholder}
									data={unmapped.map(({ value, label }) => ({ value, label }))}
									value={group}
									onChange={setPickedGroup}
									searchable
									nothingFoundMessage={nothingFoundMessage}
									readOnly={adding.pending}
									error={adding.failure}
								/>
							</Grid.Col>
							<Grid.Col span={{ base: 12, sm: 5 }}>
								<Select
									label={roleLabel}
									placeholder={rolePlaceholder}
									data={grantable}
									value={pickedRole}
									onChange={setPickedRole}
									readOnly={adding.pending}
									inputContainer={(children) => (
										<Group gap="sm" wrap="nowrap">
											<Box flex={1} miw={0}>
												{children}
											</Box>
											<Button type="submit" loading={adding.pending} disabled={group === null || pickedRole === null}>
												{addLabel}
											</Button>
										</Group>
									)}
								/>
							</Grid.Col>
						</Grid>
					</Box>
				)}

				{search.searchable && (
					<SearchInput
						value={search.query}
						onChange={search.setQuery}
						placeholder={searchPlaceholder}
						{...getStyles("search")}
					/>
				)}

				<RowList
					withBorder={withBorder}
					empty={
						search.matches.length === 0 && (
							<EmptyState
								size="sm"
								description={shown.length === 0 ? emptyLabel : nothingFoundMessage}
								{...getStyles("empty")}
							/>
						)
					}
					{...getStyles("list")}
				>
					{search.matches.map((mapping) => (
						<MappingRow
							key={mapping.group}
							mapping={mapping}
							group={groups.find((candidate) => candidate.value === mapping.group)}
							roles={roles}
							readOnly={readOnly}
							action={changing}
							onRoleChange={(role) => changeRole(mapping, role)}
							onRemove={() => save(shown.filter((other) => other.group !== mapping.group))}
							props={props}
							getStyles={getStyles}
						/>
					))}
				</RowList>
			</Stack>
		</Box>
	);
});

GroupRoleMapping.displayName = "mantine-saas-kit/GroupRoleMapping";
