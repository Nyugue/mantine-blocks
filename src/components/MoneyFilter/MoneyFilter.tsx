import { type Factory, factory, useProps } from "@mantine/core";
import { formatMoney } from "../../core/format";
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
	const { currency: currencyProp, ...props } = useProps("MoneyFilter", numberFilterDefaults, _props);
	const [settings] = useFormatSettings();
	const currency = currencyProp ?? settings.currency;

	return (
		<NumberLikeFilter
			{...props}
			format={(value) => formatMoney(value, currency, settings.locale)}
			input={({ value, onChange, label, placeholder }) => (
				<MoneyInput
					aria-label={label}
					placeholder={placeholder}
					currency={currency}
					value={value}
					onChange={onChange}
					flex={1}
				/>
			)}
		/>
	);
});

MoneyFilter.displayName = "mantine-blocks/MoneyFilter";
