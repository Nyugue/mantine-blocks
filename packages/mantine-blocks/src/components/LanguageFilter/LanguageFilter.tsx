import { type Factory, factory, useProps } from "@mantine/core";
import type { FilterStylesNames } from "../../shared/filterShell";
import { useIntlOptions } from "../../shared/intlSelect";
import { EnumFilter, type EnumFilterProps } from "../EnumFilter/EnumFilter";

export interface LanguageFilterProps extends Omit<EnumFilterProps, "options"> {
	/** Names and sorts the languages in this language. Replaces the provider's locale. */
	locale?: string;
}

export type LanguageFilterFactory = Factory<{
	props: LanguageFilterProps;
	stylesNames: FilterStylesNames;
}>;

export const LanguageFilter = factory<LanguageFilterFactory>((_props) => {
	"use memo";

	const { locale, ...props } = useProps("LanguageFilter", null, _props);

	const options = useIntlOptions("language", locale);

	return <EnumFilter {...props} options={options} __staticSelector="LanguageFilter" />;
});

LanguageFilter.displayName = "mantine-blocks/LanguageFilter";
