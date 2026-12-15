import { type Factory, factory, useProps } from "@mantine/core";
import { IconCreditCardOff } from "@tabler/icons-react";
import {
	type DateLike,
	formatDate,
	formatMoney,
	SystemBanner,
	type SystemBannerProps,
	type SystemBannerStylesNames,
	useFormatSettings,
} from "mantine-blocks";
import type { ReactNode } from "react";

export type PaymentFailedBannerStylesNames = SystemBannerStylesNames;

export interface PaymentFailedDetails {
	/** The amount that failed, formatted */
	amount: string;
	/** When the payment is tried again, formatted */
	retryAt?: string;
	/** When access stops unless the payment goes through, formatted */
	suspendsAt?: string;
}

export interface PaymentFailedBannerProps extends Omit<SystemBannerProps, "kind" | "tone" | "children" | "action"> {
	/** What the failed payment was for, in the currency's smallest unit, such as cents */
	amount: number;
	/** ISO 4217 code of the amount @default the provider's currency */
	currency?: string;
	/** When the payment is tried again */
	retryAt?: DateLike;
	/** When access stops unless the payment goes through */
	suspendsAt?: DateLike;
	/** Shows a button to update the payment method. It may be async: the button stays pending and the banner shows the error if it throws. */
	onUpdatePayment?: () => unknown;
	/** Shows a link to update the payment method, through the provider's `linkComponent`, in place of the button */
	updatePaymentHref?: string;
	/** The message, from the formatted amount and dates */
	message?: (details: PaymentFailedDetails) => ReactNode;
	/** @default "Update payment method" */
	updatePaymentLabel?: string;
	/** @default a crossed-out card */
	icon?: ReactNode;
	/** Shown when `onUpdatePayment` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type PaymentFailedBannerFactory = Factory<{
	props: PaymentFailedBannerProps;
	ref: HTMLDivElement;
	stylesNames: PaymentFailedBannerStylesNames;
}>;

const defaultProps = {
	message: ({ amount, retryAt, suspendsAt }: PaymentFailedDetails) => {
		const failed = `We couldn't charge ${amount}.`;

		if (suspendsAt) {
			return `${failed} Update your payment method before ${suspendsAt} to keep access.`;
		}

		if (retryAt) {
			return `${failed} We'll try again on ${retryAt}.`;
		}

		return `${failed} Update your payment method to keep access.`;
	},
	updatePaymentLabel: "Update payment method",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<PaymentFailedBannerProps>;

export const PaymentFailedBanner = factory<PaymentFailedBannerFactory>((_props) => {
	"use memo";

	const {
		amount,
		currency,
		retryAt,
		suspendsAt,
		onUpdatePayment,
		updatePaymentHref,
		message,
		updatePaymentLabel,
		icon,
		...others
	} = useProps("PaymentFailedBanner", defaultProps, _props);

	const [settings] = useFormatSettings();

	const date = (value: DateLike | undefined) =>
		value == null ? undefined : formatDate(value, "date", settings.locale, settings.timeZone, settings);

	const action = updatePaymentHref
		? { label: updatePaymentLabel, href: updatePaymentHref }
		: onUpdatePayment && { label: updatePaymentLabel, run: onUpdatePayment };

	return (
		<SystemBanner
			__staticSelector="PaymentFailedBanner"
			tone="danger"
			icon={icon ?? <IconCreditCardOff size="1.25em" aria-hidden />}
			action={action}
			{...others}
		>
			{message({
				amount: formatMoney(amount, currency ?? settings.currency, settings.locale),
				retryAt: date(retryAt),
				suspendsAt: date(suspendsAt),
			})}
		</SystemBanner>
	);
});

PaymentFailedBanner.displayName = "mantine-saas-kit/PaymentFailedBanner";
