import { type Factory, factory, useProps } from "@mantine/core";
import { formatVatNumber } from "../../core/identifiers";
import { type IdentifierFilterProps, identifierFilterDefaults, TextLikeFilter } from "../../shared/textFilter";
import { VatNumberInput } from "../VatNumberInput/VatNumberInput";

export interface VatNumberFilterProps extends IdentifierFilterProps {}

export type VatNumberFilterFactory = Factory<{
	props: VatNumberFilterProps;
}>;

export const VatNumberFilter = factory<VatNumberFilterFactory>((_props) => {
	"use memo";

	const props = useProps("VatNumberFilter", identifierFilterDefaults, _props);

	return <TextLikeFilter {...props} format={formatVatNumber} input={VatNumberInput} />;
});

VatNumberFilter.displayName = "mantine-blocks/VatNumberFilter";
