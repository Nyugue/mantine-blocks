import { type Factory, factory, useProps } from "@mantine/core";
import { type FilterProps, filterDefaults } from "../../shared/filterShell";
import { TextLikeFilter } from "../../shared/textFilter";

export interface AddressFilterProps extends FilterProps {
	/** @default { contains: "contains" } */
	operatorLabels?: Record<"contains", string>;
	placeholder?: string;
}

export type AddressFilterFactory = Factory<{
	props: AddressFilterProps;
}>;

const defaultProps = {
	...filterDefaults,
	operatorLabels: { contains: "contains" },
} satisfies Partial<AddressFilterProps>;

const operators: "contains"[] = ["contains"];

export const AddressFilter = factory<AddressFilterFactory>((_props) => {
	"use memo";

	const props = useProps("AddressFilter", defaultProps, _props);

	return <TextLikeFilter {...props} operators={operators} />;
});

AddressFilter.displayName = "mantine-blocks/AddressFilter";
