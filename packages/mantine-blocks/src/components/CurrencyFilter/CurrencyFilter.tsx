import { type Factory, factory, useProps } from "@mantine/core";
import type { FilterStylesNames } from "../../shared/filterShell";
import { useIntlOptions } from "../../shared/intlSelect";
import { EnumFilter, type EnumFilterProps } from "../EnumFilter/EnumFilter";

export interface CurrencyFilterProps extends Omit<EnumFilterProps, "options"> {
	/** Names and sorts the currencies in this language. Replaces the provider's locale. */
	locale?: string;
}

export type CurrencyFilterFactory = Factory<{
	props: CurrencyFilterProps;
	stylesNames: FilterStylesNames;
}>;

export const CurrencyFilter = factory<CurrencyFilterFactory>((_props) => {
	"use memo";

	const { locale, ...props } = useProps("CurrencyFilter", null, _props);

	const options = useIntlOptions("currency", locale);

	return <EnumFilter {...props} options={options} __staticSelector="CurrencyFilter" />;
});

CurrencyFilter.displayName = "mantine-blocks/CurrencyFilter";
