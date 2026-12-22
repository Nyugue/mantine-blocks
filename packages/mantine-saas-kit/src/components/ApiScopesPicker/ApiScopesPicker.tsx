import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	SegmentedControl,
	type StylesApiProps,
	Table,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { Locked } from "mantine-blocks";
import type { ApiScope, ApiScopeAccess, ApiScopesValue } from "../../shared/apiKeys";
import { GroupedRows } from "../../shared/CheckMatrix";
import classes from "../../shared/CheckMatrix.module.css";
import { SearchInput, useListSearch } from "../../shared/search";

export type ApiScopesPickerStylesNames = "root" | "table" | "group" | "row" | "label" | "control";

export interface ApiScopesPickerProps
	extends BoxProps,
		StylesApiProps<ApiScopesPickerFactory>,
		ElementProps<"div", "onChange" | "defaultValue" | "value"> {
	/** The rows, grouped by `group` in the order the groups first appear */
	scopes: ApiScope[];
	value?: ApiScopesValue;
	defaultValue?: ApiScopesValue;
	onChange?: (value: ApiScopesValue) => void;
	readOnly?: boolean;
	/** @default "No access" */
	noneLabel?: string;
	/** @default "Read" */
	readLabel?: string;
	/** @default "Read and write" */
	writeLabel?: string;
	/** Accessible name of a scope's choices @default (scope) => `${scope} access` */
	accessLabel?: (scope: string) => string;
	/** Accessible name of the choices in a group's row, which set every scope of the group @default (group) => `All ${group} scopes` */
	groupAccessLabel?: (group: string) => string;
	/** Adds a search box over the scopes @default true from 8 scopes */
	searchable?: boolean;
	/** @default "Search scopes" */
	searchPlaceholder?: string;
	/** @default "No scope matches" */
	nothingFoundLabel?: string;
}

export type ApiScopesPickerFactory = Factory<{
	props: ApiScopesPickerProps;
	ref: HTMLDivElement;
	stylesNames: ApiScopesPickerStylesNames;
}>;

const defaultProps = {
	noneLabel: "No access",
	readLabel: "Read",
	writeLabel: "Read and write",
	accessLabel: (scope: string) => `${scope} access`,
	groupAccessLabel: (group: string) => `All ${group} scopes`,
	searchPlaceholder: "Search scopes",
	nothingFoundLabel: "No scope matches",
} satisfies Partial<ApiScopesPickerProps>;

const noAccess: ApiScopesValue = {};

const accesses: ApiScopeAccess[] = ["none", "read", "write"];

/** The access a scope takes when its group is set to `access`: read for a read-only scope set to write */
const cappedAt = (scope: ApiScope, access: ApiScopeAccess) => (access === "write" && scope.readOnly ? "read" : access);

export const ApiScopesPicker = factory<ApiScopesPickerFactory>((_props) => {
	"use memo";

	const props = useProps("ApiScopesPicker", defaultProps, _props);
	const {
		scopes,
		value,
		defaultValue,
		onChange,
		readOnly,
		noneLabel,
		readLabel,
		writeLabel,
		accessLabel,
		groupAccessLabel,
		searchable,
		searchPlaceholder,
		nothingFoundLabel,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<ApiScopesPickerFactory>({
		name: "ApiScopesPicker",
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

	const [current, setCurrent] = useUncontrolled({ value, defaultValue, finalValue: noAccess, onChange });

	const search = useListSearch(scopes, (scope) => `${scope.label} ${scope.group ?? ""}`, searchable);

	const choices = (writable: boolean) => [
		{ value: "none", label: noneLabel },
		{ value: "read", label: readLabel },
		...(writable ? [{ value: "write", label: writeLabel }] : []),
	];

	const groupControl = (group: string, groupScopes: ApiScope[]) => {
		const open = groupScopes.filter((scope) => !scope.disabledReason);
		const shared = accesses.find((access) =>
			open.every((scope) => (current[scope.value] ?? "none") === cappedAt(scope, access)),
		);

		return (
			<Table.Td>
				{open.length > 0 && (
					<SegmentedControl
						fullWidth
						aria-label={groupAccessLabel(group)}
						readOnly={readOnly}
						value={shared ?? ""}
						onChange={(access) =>
							setCurrent({
								...current,
								...Object.fromEntries(open.map((scope) => [scope.value, cappedAt(scope, access as ApiScopeAccess)])),
							})
						}
						data={choices(open.some((scope) => !scope.readOnly))}
						{...getStyles("control")}
					/>
				)}
			</Table.Td>
		);
	};

	return (
		<Box {...getStyles("root")} {...others}>
			{search.searchable && (
				<SearchInput value={search.query} onChange={search.setQuery} placeholder={searchPlaceholder} mb="xs" />
			)}
			{search.matches.length === 0 && (
				<Text size="sm" c="dimmed" py="xs">
					{nothingFoundLabel}
				</Text>
			)}
			<Table {...getStyles("table")}>
				<GroupedRows rows={search.matches} span={2} groupStyles={getStyles("group")} renderGroupCells={groupControl}>
					{(scope) => (
						<Table.Tr key={scope.value} {...getStyles("row")}>
							<Table.Th scope="row" fw="normal" {...getStyles("label")}>
								{scope.disabledReason ? <Locked label={scope.label} reason={scope.disabledReason} /> : scope.label}
							</Table.Th>
							<Table.Td>
								<SegmentedControl
									fullWidth
									aria-label={accessLabel(scope.label)}
									readOnly={readOnly}
									disabled={Boolean(scope.disabledReason)}
									value={current[scope.value] ?? "none"}
									onChange={(access) => setCurrent({ ...current, [scope.value]: access as ApiScopeAccess })}
									data={choices(!scope.readOnly)}
									{...getStyles("control")}
								/>
							</Table.Td>
						</Table.Tr>
					)}
				</GroupedRows>
			</Table>
		</Box>
	);
});

ApiScopesPicker.classes = classes;
ApiScopesPicker.displayName = "mantine-saas-kit/ApiScopesPicker";
