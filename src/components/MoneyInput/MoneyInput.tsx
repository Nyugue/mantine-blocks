import { type Factory, factory, NativeSelect, NumberInput, type NumberInputProps, useProps } from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { currencyFractionDigits } from "../../core/format";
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
	/** Adds a currency menu to the field, which calls this. The amount keeps its value when the number of decimals changes. */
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

function formatParts(currency: string, locale: string | undefined) {
	const parts = new Intl.NumberFormat(locale, { style: "currency", currency }).formatToParts(1234567.5);
	const part = (type: Intl.NumberFormatPartTypes) => parts.find((item) => item.type === type)?.value;

	return { symbol: part("currency") ?? currency, group: part("group") ?? ",", decimal: part("decimal") ?? "." };
}

export const MoneyInput = factory<MoneyInputFactory>((_props) => {
	const {
		value,
		defaultValue,
		onChange,
		currency: currencyProp,
		onCurrencyChange,
		currencies,
		locale: localeProp,
		currencyLabel,
		className,
		...others
	} = useProps("MoneyInput", defaultProps, _props);

	const [settings] = useFormatSettings();
	const currency = currencyProp ?? settings.currency;
	const locale = localeProp ?? settings.locale;

	const [amount, setAmount] = useUncontrolled({ value, defaultValue, finalValue: null, onChange });

	const digits = currencyFractionDigits(currency, locale);
	const { symbol, group, decimal } = formatParts(currency, locale);

	const changeCurrency = (next: string) => {
		const nextDigits = currencyFractionDigits(next, locale);

		if (amount !== null && nextDigits !== digits) setAmount(Math.round(amount * 10 ** (nextDigits - digits)));

		onCurrencyChange?.(next);
	};

	return (
		<NumberInput
			className={[classes.root, className].join(" ")}
			value={amount === null ? "" : amount / 10 ** digits}
			onChange={(next) => {
				if (next === "") setAmount(null);
				else if (Number.isFinite(Number(next))) setAmount(Math.round(Number(next) * 10 ** digits));
			}}
			decimalScale={digits}
			fixedDecimalScale={digits > 0}
			allowDecimal={digits > 0}
			thousandSeparator={group}
			decimalSeparator={decimal}
			leftSection={<span className={classes.symbol}>{symbol}</span>}
			rightSection={
				onCurrencyChange && (
					<NativeSelect
						variant="unstyled"
						aria-label={currencyLabel}
						data={currencies.includes(currency) ? currencies : [currency, ...currencies]}
						value={currency}
						onChange={(event) => changeCurrency(event.currentTarget.value)}
						w="100%"
						// Its own width, or it inherits the outer field's through the CSS variable
						rightSectionWidth="calc(var(--input-height) * 2 / 3)"
					/>
				)
			}
			rightSectionWidth={onCurrencyChange ? "calc(var(--input-height) * 2)" : undefined}
			rightSectionPointerEvents="all"
			{...others}
		/>
	);
});

MoneyInput.displayName = "mantine-blocks/MoneyInput";
