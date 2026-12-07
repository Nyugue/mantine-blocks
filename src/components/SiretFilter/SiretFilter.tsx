import { type Factory, factory, useProps } from "@mantine/core";
import { formatSiret } from "../../core/identifiers";
import { type IdentifierFilterProps, identifierFilterDefaults, TextLikeFilter } from "../../shared/textFilter";
import { SiretInput } from "../SiretInput/SiretInput";

export interface SiretFilterProps extends IdentifierFilterProps {}

export type SiretFilterFactory = Factory<{
	props: SiretFilterProps;
}>;

export const SiretFilter = factory<SiretFilterFactory>((_props) => {
	"use memo";

	const props = useProps("SiretFilter", identifierFilterDefaults, _props);

	return <TextLikeFilter {...props} format={formatSiret} input={SiretInput} />;
});

SiretFilter.displayName = "mantine-blocks/SiretFilter";
