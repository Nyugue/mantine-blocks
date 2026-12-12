import { type Factory, factory, type StylesApiProps, useProps, useStyles } from "@mantine/core";
import { formatVatNumber } from "../../core/identifiers";
import type { FilterStylesNames } from "../../shared/filterShell";
import { type IdentifierFilterProps, identifierFilterDefaults, TextLikeFilter } from "../../shared/textFilter";
import { VatNumberInput } from "../VatNumberInput/VatNumberInput";

export interface VatNumberFilterProps
	extends IdentifierFilterProps,
		Omit<StylesApiProps<VatNumberFilterFactory>, "variant"> {}

export type VatNumberFilterFactory = Factory<{
	props: VatNumberFilterProps;
	stylesNames: FilterStylesNames;
}>;

export const VatNumberFilter = factory<VatNumberFilterFactory>((_props) => {
	"use memo";

	const props = useProps("VatNumberFilter", identifierFilterDefaults, _props);
	const { classNames, styles, unstyled, vars, attributes, ...others } = props;

	const getStyles = useStyles<VatNumberFilterFactory>({
		name: "VatNumberFilter",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	return <TextLikeFilter {...others} format={formatVatNumber} input={VatNumberInput} getStyles={getStyles} />;
});

VatNumberFilter.displayName = "mantine-blocks/VatNumberFilter";
