import { type Factory, factory, useProps } from "@mantine/core";
import { formatIban } from "../../core/identifiers";
import { type IdentifierFilterProps, identifierFilterDefaults, TextLikeFilter } from "../../shared/textFilter";
import { IbanInput } from "../IbanInput/IbanInput";

export interface IbanFilterProps extends IdentifierFilterProps {}

export type IbanFilterFactory = Factory<{
	props: IbanFilterProps;
}>;

export const IbanFilter = factory<IbanFilterFactory>((_props) => {
	"use memo";

	const props = useProps("IbanFilter", identifierFilterDefaults, _props);

	return <TextLikeFilter {...props} format={formatIban} input={IbanInput} />;
});

IbanFilter.displayName = "mantine-blocks/IbanFilter";
