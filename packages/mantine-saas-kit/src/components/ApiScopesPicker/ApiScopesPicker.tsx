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
import { Locked } from "mantine-blocks";
import type { ApiScope, ApiScopeAccess, ApiScopesValue } from "../../shared/apiKeys";
import { GroupedRows } from "../../shared/CheckMatrix";
import classes from "../../shared/CheckMatrix.module.css";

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
				<GroupedRows rows={scopes} span={2} groupStyles={getStyles("group")}>
					{(scope) => (
						<Table.Tr key={scope.value} {...getStyles("row")}>
							<Table.Th scope="row" fw="normal" {...getStyles("label")}>
								{scope.disabledReason ? <Locked label={scope.label} reason={scope.disabledReason} /> : scope.label}
							</Table.Th>
							<Table.Td w="1%">
								<SegmentedControl
									fullWidth
									aria-label={accessLabel(scope.label)}
									readOnly={readOnly}
									disabled={Boolean(scope.disabledReason)}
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
					)}
				</GroupedRows>
			</Table>
		</Box>
	);
});

ApiScopesPicker.classes = classes;
ApiScopesPicker.displayName = "mantine-saas-kit/ApiScopesPicker";
