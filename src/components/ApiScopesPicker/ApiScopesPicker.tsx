import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	SegmentedControl,
	Table,
	useProps,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { Fragment } from "react";
import type { ApiScope, ApiScopeAccess, ApiScopesValue } from "../../shared/apiKeys";
import { byGroup } from "../../shared/byGroup";
import classes from "./ApiScopesPicker.module.css";

export interface ApiScopesPickerProps extends BoxProps, ElementProps<"div", "onChange" | "defaultValue" | "value"> {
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
}

export type ApiScopesPickerFactory = Factory<{
	props: ApiScopesPickerProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	noneLabel: "No access",
	readLabel: "Read",
	writeLabel: "Read and write",
	accessLabel: (scope: string) => `${scope} access`,
} satisfies Partial<ApiScopesPickerProps>;

const noAccess: ApiScopesValue = {};

export const ApiScopesPicker = factory<ApiScopesPickerFactory>((_props) => {
	"use memo";

	const { scopes, value, defaultValue, onChange, readOnly, noneLabel, readLabel, writeLabel, accessLabel, ...others } =
		useProps("ApiScopesPicker", defaultProps, _props);

	const [current, setCurrent] = useUncontrolled({ value, defaultValue, finalValue: noAccess, onChange });

	return (
		<Box {...others}>
			<Table>
				<Table.Tbody>
					{byGroup(scopes).map(([group, items]) => (
						<Fragment key={group ?? ""}>
							{group && (
								<Table.Tr className={classes.group}>
									<Table.Th colSpan={2} scope="colgroup">
										{group}
									</Table.Th>
								</Table.Tr>
							)}
							{items.map((scope) => (
								<Table.Tr key={scope.key}>
									<Table.Th scope="row" fw="normal">
										{scope.label}
									</Table.Th>
									<Table.Td ta="right">
										<SegmentedControl
											size="xs"
											aria-label={accessLabel(scope.label)}
											readOnly={readOnly}
											value={current[scope.key] ?? "none"}
											onChange={(access) => setCurrent({ ...current, [scope.key]: access as ApiScopeAccess })}
											data={[
												{ value: "none", label: noneLabel },
												{ value: "read", label: readLabel },
												...(scope.readOnly ? [] : [{ value: "write", label: writeLabel }]),
											]}
										/>
									</Table.Td>
								</Table.Tr>
							))}
						</Fragment>
					))}
				</Table.Tbody>
			</Table>
		</Box>
	);
});

ApiScopesPicker.displayName = "mantine-blocks/ApiScopesPicker";
