import { type Factory, factory, useProps } from "@mantine/core";
import { type FilterProps, filterDefaults } from "../../shared/filterShell";
import { TextLikeFilter } from "../../shared/textFilter";

type TextOperator = "contains" | "is" | "isNot";

export interface TextFilterProps extends FilterProps {
	/** @default ["contains", "is", "isNot"] */
	operators?: TextOperator[];
	/** @default { contains: "contains", is: "is", isNot: "is not" } */
	operatorLabels?: Record<TextOperator, string>;
	placeholder?: string;
}

export type TextFilterFactory = Factory<{
	props: TextFilterProps;
}>;

const defaultProps = {
	...filterDefaults,
	operators: ["contains", "is", "isNot"],
	operatorLabels: { contains: "contains", is: "is", isNot: "is not" },
} satisfies Partial<TextFilterProps>;

export const TextFilter = factory<TextFilterFactory>((_props) => {
	"use memo";

	const props = useProps("TextFilter", defaultProps, _props);

	return <TextLikeFilter {...props} />;
});

TextFilter.displayName = "mantine-blocks/TextFilter";
