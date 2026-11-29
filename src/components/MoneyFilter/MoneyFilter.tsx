import { type Factory, factory, useProps } from "@mantine/core";
import { formatMoney } from "../../core/format";
import { formatParts } from "../../shared/formatParts";
import { type NumberFilterBaseProps, NumberLikeFilter, numberFilterDefaults } from "../../shared/numberFilter";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { MoneyInput } from "../MoneyInput/MoneyInput";

export interface MoneyFilterProps extends NumberFilterBaseProps {
	/** ISO 4217 code of the amounts, in minor units as in `MoneyInput`. Replaces the provider's currency. */
	currency?: string;
}

export type MoneyFilterFactory = Factory<{
	props: MoneyFilterProps;
}>;

export const MoneyFilter = factory<MoneyFilterFactory>((_props) => {
	"use memo";

	const { currency: currencyProp, ...props } = useProps("MoneyFilter", numberFilterDefaults, _props);
	const [settings] = useFormatSettings();
	const currency = currencyProp ?? settings.currency;
	const { symbol, symbolAfter } = formatParts(currency, settings.locale);

	return (
		<NumberLikeFilter
			{...props}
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
