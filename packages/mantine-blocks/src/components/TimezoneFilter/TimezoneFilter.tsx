import { type Factory, factory, useProps } from "@mantine/core";
import type { FilterStylesNames } from "../../shared/filterShell";
import { useIntlOptions } from "../../shared/intlSelect";
import { EnumFilter, type EnumFilterProps } from "../EnumFilter/EnumFilter";

export interface TimezoneFilterProps extends Omit<EnumFilterProps, "options"> {
	/** Sorts the time zones in this language. Replaces the provider's locale. */
	locale?: string;
}

export type TimezoneFilterFactory = Factory<{
	props: TimezoneFilterProps;
	stylesNames: FilterStylesNames;
}>;

export const TimezoneFilter = factory<TimezoneFilterFactory>((_props) => {
	"use memo";

	const { locale, ...props } = useProps("TimezoneFilter", null, _props);

	const options = useIntlOptions("timeZone", locale);

	return <EnumFilter {...props} options={options} __staticSelector="TimezoneFilter" />;
});

TimezoneFilter.displayName = "mantine-blocks/TimezoneFilter";
