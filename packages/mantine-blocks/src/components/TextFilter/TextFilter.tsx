import { type Factory, factory, type StylesApiProps, useProps, useStyles } from "@mantine/core";
import {
	emptyOperatorLabels,
	type FilterProps,
	type FilterStylesNames,
	filterDefaults,
} from "../../shared/filterShell";
import { TextLikeFilter } from "../../shared/textFilter";

type TextOperator = "contains" | "is" | "isNot" | "isEmpty" | "isNotEmpty";

export interface TextFilterProps extends FilterProps, Omit<StylesApiProps<TextFilterFactory>, "variant"> {
	/** @default ["contains", "is", "isNot"] */
	operators?: TextOperator[];
	/** @default { contains: "contains", is: "is", isNot: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" } */
	operatorLabels?: Record<TextOperator, string>;
	placeholder?: string;
}

export type TextFilterFactory = Factory<{
	props: TextFilterProps;
	stylesNames: FilterStylesNames;
}>;

const defaultProps = {
	...filterDefaults,
	operators: ["contains", "is", "isNot"],
	operatorLabels: { contains: "contains", is: "is", isNot: "is not", ...emptyOperatorLabels },
} satisfies Partial<TextFilterProps>;

export const TextFilter = factory<TextFilterFactory>((_props) => {
	"use memo";

	const props = useProps("TextFilter", defaultProps, _props);
	const { classNames, styles, unstyled, vars, attributes, ...others } = props;

	const getStyles = useStyles<TextFilterFactory>({
		name: "TextFilter",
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

TextFilter.displayName = "mantine-blocks/TextFilter";
