import { type Factory, factory, NumberInput, type NumberInputProps, Text, useProps } from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { formatMoney, formatNumber, useFormatSettings } from "mantine-blocks";
import type { ReactNode } from "react";

export interface SeatsTotalDetails {
	/** The seats, formatted */
	seats: string;
	/** One seat's price, formatted */
	price: string;
	/** The seats times the price, formatted */
	total: string;
	interval: string | undefined;
}

export interface SeatsInputProps
	extends Omit<
		NumberInputProps,
		"value" | "defaultValue" | "onChange" | "min" | "max" | "allowDecimal" | "allowNegative"
	> {
	/** A number of seats, or an empty string while the field is cleared, as `NumberInput`'s */
	value?: number | string;
	defaultValue?: number | string;
	onChange?: (value: number | string) => void;
	/** Seats taken by members, the fewest the field accepts @default 1 */
	used?: number;
	/** The most seats the plan allows */
	max?: number;
	/** One seat's price, in the currency's smallest unit, such as cents. Shows the total under the field. */
	pricePerSeat?: number;
	/** ISO 4217 code of the price @default the provider's currency */
	currency?: string;
	/** What the price covers, such as "month", which `totalLabel` puts in words */
	interval?: string;
	/** Under the field when it's at the seats in use @default (used, formatted) => `${formatted} ${used === 1 ? "seat is" : "seats are"} in use. Remove members to go lower.` */
	usedLabel?: (used: number, formatted: string) => ReactNode;
	/** Under the field when it's at the plan's most @default (max, formatted) => `Your plan allows up to ${formatted} ${max === 1 ? "seat" : "seats"}.` */
	maxLabel?: (max: number, formatted: string) => ReactNode;
	/** @default ({ seats, price, total, interval }) => `${seats} × ${price} = ${total}${interval ? ` / ${interval}` : ""}` */
	totalLabel?: (details: SeatsTotalDetails) => ReactNode;
}

export type SeatsInputFactory = Factory<{
	props: SeatsInputProps;
	ref: HTMLInputElement;
}>;

const defaultProps = {
	label: "Seats",
	usedLabel: (used: number, formatted: string) =>
		`${formatted} ${used === 1 ? "seat is" : "seats are"} in use. Remove members to go lower.`,
	maxLabel: (max: number, formatted: string) => `Your plan allows up to ${formatted} ${max === 1 ? "seat" : "seats"}.`,
	totalLabel: ({ seats, price, total, interval }: SeatsTotalDetails) =>
		`${seats} × ${price} = ${total}${interval ? ` / ${interval}` : ""}`,
} satisfies Partial<SeatsInputProps>;

const asIs = (children: ReactNode) => children;

export const SeatsInput = factory<SeatsInputFactory>((_props) => {
	"use memo";

	const {
		value,
		defaultValue,
		onChange,
		used,
		max,
		pricePerSeat,
		currency,
		interval,
		usedLabel,
		maxLabel,
		totalLabel,
		inputContainer = asIs,
		...others
	} = useProps("SeatsInput", defaultProps, _props);

	const [{ locale, currency: defaultCurrency }] = useFormatSettings();
	const min = Math.max(used ?? 1, 1);
	const [seats, setSeats] = useUncontrolled<number | string>({ value, defaultValue, finalValue: min, onChange });

	const count = typeof seats === "number" ? seats : undefined;

	const limitLabel = () => {
		if (count === undefined) {
			return undefined;
		}

		if (used !== undefined && count <= used) {
			return usedLabel(used, formatNumber(used, { locale }));
		}

		if (max !== undefined && count >= max) {
			return maxLabel(max, formatNumber(max, { locale }));
		}

		return undefined;
	};

	const limit = limitLabel();

	const code = currency ?? defaultCurrency;
	const total =
		count !== undefined && pricePerSeat !== undefined
			? totalLabel({
					seats: formatNumber(count, { locale }),
					price: formatMoney(pricePerSeat, code, locale),
					total: formatMoney(count * pricePerSeat, code, locale),
					interval,
				})
			: undefined;

	return (
		<NumberInput
			value={seats}
			onChange={setSeats}
			min={min}
			max={max}
			allowDecimal={false}
			allowNegative={false}
			inputContainer={(children) =>
				inputContainer(
					<>
						{children}
						{(limit || total) && (
							<div aria-live="polite">
								{total && (
									<Text size="sm" fw={500} mt={6}>
										{total}
									</Text>
								)}
								{limit && (
									<Text size="xs" c="dimmed" mt={4}>
										{limit}
									</Text>
								)}
							</div>
						)}
					</>,
				)
			}
			{...others}
		/>
	);
});

SeatsInput.displayName = "mantine-saas-kit/SeatsInput";
