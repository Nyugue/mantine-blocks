import { type Factory, factory, NumberInput, type NumberInputProps, useProps } from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { currencyFractionDigits } from "../../core/format";
import { formatParts } from "../../shared/formatParts";
import { SectionSelect } from "../../shared/SectionSelect";
import { useFormatSettings } from "../../theme/BlocksProvider";
import classes from "./MoneyInput.module.css";

export interface MoneyInputProps
	extends Omit<
		NumberInputProps,
		| "value"
		| "defaultValue"
		| "onChange"
		| "decimalScale"
		| "fixedDecimalScale"
		| "allowDecimal"
		| "thousandSeparator"
		| "decimalSeparator"
	> {
	/** In the currency's minor unit, cents for EUR, as in `MoneyText` */
	value?: number | null;
	defaultValue?: number | null;
	onChange?: (value: number | null) => void;
	/** ISO 4217 code. Replaces the provider's currency. */
	currency?: string;
	/** Adds a currency menu to the field, which calls this. The shown amount stays the same when the number of decimals changes. */
	onCurrencyChange?: (currency: string) => void;
	/** Codes in the currency menu @default ["EUR", "USD", "GBP"] */
	currencies?: string[];
	/** Replaces the provider's locale */
	locale?: string;
	/** Accessible name of the currency menu @default "Currency" */
	currencyLabel?: string;
}

export type MoneyInputFactory = Factory<{
	props: MoneyInputProps;
	ref: HTMLInputElement;
}>;

const defaultProps = {
	currencies: ["EUR", "USD", "GBP"],
	currencyLabel: "Currency",
	hideControls: true,
} satisfies Partial<MoneyInputProps>;

export const MoneyInput = factory<MoneyInputFactory>((_props) => {
	"use memo";

	const {
		value,
		defaultValue,
		onChange,
		currency: currencyProp,
		onCurrencyChange,
		currencies,
		locale: localeProp,
		currencyLabel,
		...others
	} = useProps("MoneyInput", defaultProps, _props);

	const [amount, setAmount] = useUncontrolled({ value, defaultValue, finalValue: null, onChange });

	const [settings] = useFormatSettings();
	const currency = currencyProp ?? settings.currency;
	const locale = localeProp ?? settings.locale;

	const digits = currencyFractionDigits(currency, locale);
	const scale = 10 ** digits;
	const { symbol, symbolAfter, group, decimal } = formatParts(currency, locale);
	const symbolSection = <span className={classes.symbol}>{symbol}</span>;
	const symbolWidth = `calc(var(--input-height) + ${symbol.length - 1}ch)`;

	const changeCurrency = (next: string) => {
		const nextDigits = currencyFractionDigits(next, locale);

		if (amount !== null && nextDigits !== digits) {
			setAmount(Math.round(amount * 10 ** (nextDigits - digits)));
		}

		onCurrencyChange?.(next);
	};

	return (
		<NumberInput
			value={amount === null ? "" : amount / scale}
			onChange={(next) => {
				if (next === "") {
					setAmount(null);
				} else if (Number.isFinite(Number(next))) {
					setAmount(Math.round(Number(next) * scale));
				}
			}}
			decimalScale={digits}
			fixedDecimalScale={digits > 0}
			allowDecimal={digits > 0}
			thousandSeparator={group}
			decimalSeparator={decimal}
			leftSection={(onCurrencyChange || !symbolAfter) && symbolSection}
			leftSectionWidth={symbol.length > 1 ? symbolWidth : undefined}
			rightSection={
				onCurrencyChange ? (
					<SectionSelect
						aria-label={currencyLabel}
						data={currencies.includes(currency) ? currencies : [currency, ...currencies]}
						value={currency}
						onChange={(event) => changeCurrency(event.currentTarget.value)}
					/>
				) : (
					symbolAfter && symbolSection
				)
			}
			rightSectionWidth={onCurrencyChange ? "calc(var(--input-height) * 2)" : symbolWidth}
			rightSectionPointerEvents={onCurrencyChange ? "all" : "none"}
			{...others}
		/>
	);
});

MoneyInput.displayName = "mantine-blocks/MoneyInput";
