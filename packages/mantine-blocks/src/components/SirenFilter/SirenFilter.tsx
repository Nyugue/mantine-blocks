import { type Factory, factory, type StylesApiProps, useProps, useStyles } from "@mantine/core";
import { formatSiren } from "../../core/identifiers";
import type { FilterStylesNames } from "../../shared/filterShell";
import { type IdentifierFilterProps, identifierFilterDefaults, TextLikeFilter } from "../../shared/textFilter";
import { SirenInput } from "../SirenInput/SirenInput";

export interface SirenFilterProps extends IdentifierFilterProps, Omit<StylesApiProps<SirenFilterFactory>, "variant"> {}

export type SirenFilterFactory = Factory<{
	props: SirenFilterProps;
	stylesNames: FilterStylesNames;
}>;

export const SirenFilter = factory<SirenFilterFactory>((_props) => {
	"use memo";

	const props = useProps("SirenFilter", identifierFilterDefaults, _props);
	const { classNames, styles, unstyled, vars, attributes, ...others } = props;

	const getStyles = useStyles<SirenFilterFactory>({
		name: "SirenFilter",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	return <TextLikeFilter {...others} format={formatSiren} input={SirenInput} getStyles={getStyles} />;
});

SirenFilter.displayName = "mantine-blocks/SirenFilter";
