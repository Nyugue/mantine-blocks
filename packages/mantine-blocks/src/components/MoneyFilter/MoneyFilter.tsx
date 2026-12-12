import { type Factory, factory, type StylesApiProps, useProps, useStyles } from "@mantine/core";
import { formatMoney } from "../../core/format";
import type { FilterStylesNames } from "../../shared/filterShell";
import { formatParts } from "../../shared/formatParts";
import { type NumberFilterBaseProps, NumberLikeFilter, numberFilterDefaults } from "../../shared/numberFilter";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { MoneyInput } from "../MoneyInput/MoneyInput";

export interface MoneyFilterProps extends NumberFilterBaseProps, Omit<StylesApiProps<MoneyFilterFactory>, "variant"> {
	/** ISO 4217 code of the amounts, in minor units as in `MoneyInput`. Replaces the provider's currency. */
	currency?: string;
}

export type MoneyFilterFactory = Factory<{
	props: MoneyFilterProps;
	stylesNames: FilterStylesNames;
}>;

export const MoneyFilter = factory<MoneyFilterFactory>((_props) => {
	"use memo";

	const props = useProps("MoneyFilter", numberFilterDefaults, _props);
	const { currency: currencyProp, classNames, styles, unstyled, vars, attributes, ...others } = props;

	const getStyles = useStyles<MoneyFilterFactory>({
		name: "MoneyFilter",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [settings] = useFormatSettings();
	const currency = currencyProp ?? settings.currency;
	const { symbol, symbolAfter } = formatParts(currency, settings.locale);

	return (
		<NumberLikeFilter
			{...others}
			getStyles={getStyles}
			format={(value) => formatMoney(value, currency, settings.locale)}
			sectionAfter={symbolAfter ? undefined : symbol}
			input={({ value, onChange, label, placeholder, props, chip }) => (
				<MoneyInput
					aria-label={label}
					placeholder={placeholder}
					currency={currency}
					value={value}
					onChange={onChange}
					flex={1}
					miw={0}
					{...props}
					{...(chip && {
						leftSection: null,
						rightSection: null,
						prefix: symbolAfter ? undefined : symbol,
						suffix: symbolAfter ? ` ${symbol}` : undefined,
					})}
				/>
			)}
		/>
	);
});

MoneyFilter.displayName = "mantine-blocks/MoneyFilter";
