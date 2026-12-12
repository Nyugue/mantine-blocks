import { type Factory, factory, type StylesApiProps, useProps, useStyles } from "@mantine/core";
import { formatSiret } from "../../core/identifiers";
import type { FilterStylesNames } from "../../shared/filterShell";
import { type IdentifierFilterProps, identifierFilterDefaults, TextLikeFilter } from "../../shared/textFilter";
import { SiretInput } from "../SiretInput/SiretInput";

export interface SiretFilterProps extends IdentifierFilterProps, Omit<StylesApiProps<SiretFilterFactory>, "variant"> {}

export type SiretFilterFactory = Factory<{
	props: SiretFilterProps;
	stylesNames: FilterStylesNames;
}>;

export const SiretFilter = factory<SiretFilterFactory>((_props) => {
	"use memo";

	const props = useProps("SiretFilter", identifierFilterDefaults, _props);
	const { classNames, styles, unstyled, vars, attributes, ...others } = props;

	const getStyles = useStyles<SiretFilterFactory>({
		name: "SiretFilter",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	return <TextLikeFilter {...others} format={formatSiret} input={SiretInput} getStyles={getStyles} />;
});

SiretFilter.displayName = "mantine-blocks/SiretFilter";
