import { type Factory, factory, useProps } from "@mantine/core";
import { formatSiren } from "../../core/identifiers";
import { type IdentifierFilterProps, identifierFilterDefaults, TextLikeFilter } from "../../shared/textFilter";
import { SirenInput } from "../SirenInput/SirenInput";

export interface SirenFilterProps extends IdentifierFilterProps {}

export type SirenFilterFactory = Factory<{
	props: SirenFilterProps;
}>;

export const SirenFilter = factory<SirenFilterFactory>((_props) => {
	"use memo";

	const props = useProps("SirenFilter", identifierFilterDefaults, _props);

	return <TextLikeFilter {...props} format={formatSiren} input={SirenInput} />;
});

SirenFilter.displayName = "mantine-blocks/SirenFilter";
