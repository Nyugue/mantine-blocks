import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	SegmentedControl,
	type StylesApiProps,
	Table,
	useProps,
	useStyles,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { byGroup } from "mantine-blocks";
import { Fragment } from "react";
import type { ApiScope, ApiScopeAccess, ApiScopesValue } from "../../shared/apiKeys";
import classes from "./ApiScopesPicker.module.css";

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
} satisfies Partial<ApiScopesPickerProps>;

const noAccess: ApiScopesValue = {};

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

	return (
		<Box {...getStyles("root")} {...others}>
			<Table {...getStyles("table")}>
				<Table.Tbody>
					{byGroup(scopes).map(([group, items]) => (
						<Fragment key={group ?? ""}>
							{group && (
								<Table.Tr {...getStyles("group")}>
									<Table.Th colSpan={2} scope="colgroup">
										{group}
									</Table.Th>
								</Table.Tr>
							)}
							{items.map((scope) => (
								<Table.Tr key={scope.value} {...getStyles("row")}>
									<Table.Th scope="row" fw="normal" {...getStyles("label")}>
										{scope.label}
									</Table.Th>
									<Table.Td ta="right">
										<SegmentedControl
											size="xs"
											aria-label={accessLabel(scope.label)}
											readOnly={readOnly}
											value={current[scope.value] ?? "none"}
											onChange={(access) => setCurrent({ ...current, [scope.value]: access as ApiScopeAccess })}
											data={[
												{ value: "none", label: noneLabel },
												{ value: "read", label: readLabel },
												...(scope.readOnly ? [] : [{ value: "write", label: writeLabel }]),
											]}
											{...getStyles("control")}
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

ApiScopesPicker.classes = classes;
ApiScopesPicker.displayName = "mantine-saas-kit/ApiScopesPicker";
