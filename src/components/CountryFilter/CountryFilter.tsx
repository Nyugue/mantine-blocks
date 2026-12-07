import { type Factory, factory, useProps } from "@mantine/core";
import { useIntlOptions } from "../../shared/intlSelect";
import { EnumFilter, type EnumFilterProps } from "../EnumFilter/EnumFilter";

export interface CountryFilterProps extends Omit<EnumFilterProps, "options"> {
	/** Names and sorts the countries in this language. Replaces the provider's locale. */
	locale?: string;
}

export type CountryFilterFactory = Factory<{
	props: CountryFilterProps;
}>;

export const CountryFilter = factory<CountryFilterFactory>((_props) => {
	"use memo";

	const { locale, ...props } = useProps("CountryFilter", null, _props);

	const options = useIntlOptions("region", locale);

	return <EnumFilter {...props} options={options} />;
});

CountryFilter.displayName = "mantine-blocks/CountryFilter";
