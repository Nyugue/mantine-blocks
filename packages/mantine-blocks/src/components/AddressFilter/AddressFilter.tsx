import { type Factory, factory, type StylesApiProps, useProps, useStyles } from "@mantine/core";
import {
	emptyOperatorLabels,
	type FilterProps,
	type FilterStylesNames,
	filterDefaults,
} from "../../shared/filterShell";
import { TextLikeFilter } from "../../shared/textFilter";

type AddressOperator = "contains" | "isEmpty" | "isNotEmpty";

export interface AddressFilterProps extends FilterProps, Omit<StylesApiProps<AddressFilterFactory>, "variant"> {
	/** @default ["contains"] */
	operators?: AddressOperator[];
	/** @default { contains: "contains", isEmpty: "is empty", isNotEmpty: "is not empty" } */
	operatorLabels?: Record<AddressOperator, string>;
	placeholder?: string;
}

export type AddressFilterFactory = Factory<{
	props: AddressFilterProps;
	stylesNames: FilterStylesNames;
}>;

const defaultProps = {
	...filterDefaults,
	operators: ["contains"],
	operatorLabels: { contains: "contains", ...emptyOperatorLabels },
} satisfies Partial<AddressFilterProps>;

export const AddressFilter = factory<AddressFilterFactory>((_props) => {
	"use memo";

	const props = useProps("AddressFilter", defaultProps, _props);
	const { classNames, styles, unstyled, vars, attributes, ...others } = props;

	const getStyles = useStyles<AddressFilterFactory>({
		name: "AddressFilter",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	return <TextLikeFilter {...others} getStyles={getStyles} />;
});

AddressFilter.displayName = "mantine-blocks/AddressFilter";
