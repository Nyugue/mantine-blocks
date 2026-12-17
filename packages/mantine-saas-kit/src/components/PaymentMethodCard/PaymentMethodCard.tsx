import {
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Paper,
	type PaperBaseProps,
	type StylesApiProps,
	Text,
	ThemeIcon,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconBuildingBank, IconCreditCard } from "@tabler/icons-react";
import { humanize, useAsyncAction, useFormatSettings, useNow, useWithBorder } from "mantine-blocks";

import type { ReactNode } from "react";

export type PaymentMethod =
	| {
			type: "card";
			/** Such as "visa", named through `brandLabels` */
			brand: string;
			last4: string;
			expMonth: number;
			expYear: number;
			holder?: string;
	  }
	| { type: "sepa_debit"; last4: string; bank?: string };

export type PaymentMethodCardStylesNames =
	| "root"
	| "icon"
	| "body"
	| "label"
	| "details"
	| "expiry"
	| "action"
	| "error";

export interface PaymentMethodCardProps
	extends BoxProps,
		PaperBaseProps,
		StylesApiProps<PaymentMethodCardFactory>,
		ElementProps<"div"> {
	/** `null` when there's none on file, which shows `emptyLabel` and `addLabel` */
	method: PaymentMethod | null;
	/** Shows a button to update the method, or to add one, which may be async: it stays pending and shows the error if it throws */
	onUpdate?: () => unknown;
	/** The name of each card brand @default Visa, Mastercard, American Express and other common brands */
	brandLabels?: Record<string, string>;
	/** @default (brand, last4) => `${brand} ending in ${last4}` */
	cardLabel?: (brand: string, last4: string) => string;
	/** @default (last4) => `SEPA Direct Debit ending in ${last4}` */
	sepaLabel?: (last4: string) => string;
	/** @default (date) => `Expires ${date}` */
	expiresLabel?: (date: string) => string;
	/** Shown in the warning colour @default "Expires this month" */
	expiresThisMonthLabel?: string;
	/** Shown in the danger colour @default (date) => `Expired ${date}` */
	expiredLabel?: (date: string) => string;
	/** @default "No payment method on file" */
	emptyLabel?: string;
	/** @default "Update" */
	updateLabel?: string;
	/** @default "Add a payment method" */
	addLabel?: string;
	/** Shown when `onUpdate` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type PaymentMethodCardFactory = Factory<{
	props: PaymentMethodCardProps;
	ref: HTMLDivElement;
	stylesNames: PaymentMethodCardStylesNames;
}>;

const defaultProps = {
	p: "md",
	brandLabels: {
		visa: "Visa",
		mastercard: "Mastercard",
		amex: "American Express",
		discover: "Discover",
		diners: "Diners Club",
		jcb: "JCB",
		unionpay: "UnionPay",
		cartes_bancaires: "Cartes Bancaires",
	},
	cardLabel: (brand: string, last4: string) => `${brand} ending in ${last4}`,
	sepaLabel: (last4: string) => `SEPA Direct Debit ending in ${last4}`,
	expiresLabel: (date: string) => `Expires ${date}`,
	expiresThisMonthLabel: "Expires this month",
	expiredLabel: (date: string) => `Expired ${date}`,
	emptyLabel: "No payment method on file",
	updateLabel: "Update",
	addLabel: "Add a payment method",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<PaymentMethodCardProps>;

const monthOf = (date: Date) => date.getFullYear() * 12 + date.getMonth();

const expiryColors = { expired: "danger", expiring: "warning" } as const;

function expiryStateOf(expiry: Date | undefined, thisMonth: number | null) {
	if (expiry === undefined || thisMonth === null) {
		return undefined;
	}

	if (monthOf(expiry) < thisMonth) {
		return "expired";
	}

	return monthOf(expiry) === thisMonth ? "expiring" : undefined;
}

export const PaymentMethodCard = factory<PaymentMethodCardFactory>((_props) => {
	"use memo";

	const props = useProps("PaymentMethodCard", defaultProps, _props);
	const {
		method,
		onUpdate,
		brandLabels,
		cardLabel,
		sepaLabel,
		expiresLabel,
		expiresThisMonthLabel,
		expiredLabel,
		emptyLabel,
		updateLabel,
		addLabel,
		errorMessage,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;
	const getStyles = useStyles<PaymentMethodCardFactory>({
		name: "PaymentMethodCard",
		classes: {},
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const withBorder = useWithBorder(others.withBorder);
	const [{ locale }] = useFormatSettings();
	const now = useNow();
	const { pending, failure, run } = useAsyncAction(errorMessage);
	const thisMonth = now === null ? null : monthOf(new Date(now));

	const card = method?.type === "card" ? method : undefined;
	const expiry = card ? new Date(card.expYear, card.expMonth - 1, 1) : undefined;
	const expiryText = expiry
		? new Intl.DateTimeFormat(locale, { month: "2-digit", year: "numeric" }).format(expiry)
		: undefined;
	const expiryState = expiryStateOf(expiry, thisMonth);
	const detail = method?.type === "card" ? method.holder : method?.bank;

	const label = () => {
		if (!method) {
			return emptyLabel;
		}

		return method.type === "card"
			? cardLabel(brandLabels[method.brand] ?? humanize(method.brand), method.last4)
			: sepaLabel(method.last4);
	};

	const expiryLabel = (text: string) => {
		if (expiryState === "expired") {
			return expiredLabel(text);
		}

		return expiryState === "expiring" ? expiresThisMonthLabel : expiresLabel(text);
	};

	return (
		<Paper {...getStyles("root")} {...others} withBorder={withBorder}>
			<Group gap="md" wrap="nowrap">
				<ThemeIcon variant="light" color="neutral" size="lg" {...getStyles("icon")}>
					{method?.type === "sepa_debit" ? (
						<IconBuildingBank size="1.2em" aria-hidden />
					) : (
						<IconCreditCard size="1.2em" aria-hidden />
					)}
				</ThemeIcon>

				<Box flex={1} miw={0} {...getStyles("body")}>
					<Text size="sm" fw={method ? 500 : undefined} c={method ? undefined : "dimmed"} {...getStyles("label")}>
						{label()}
					</Text>
					{(detail || expiryText) && (
						<Text size="xs" c="dimmed" {...getStyles("details")}>
							{detail}
							{detail && expiryText && " · "}
							{expiryText && (
								<Text
									span
									inherit
									c={expiryState && expiryColors[expiryState]}
									fw={expiryState ? 500 : undefined}
									{...getStyles("expiry")}
								>
									{expiryLabel(expiryText)}
								</Text>
							)}
						</Text>
					)}
				</Box>

				{onUpdate && (
					<Button variant="default" loading={pending} onClick={() => run(onUpdate)} {...getStyles("action")}>
						{method ? updateLabel : addLabel}
					</Button>
				)}
			</Group>

			{failure && (
				<Text size="sm" c="danger" role="alert" mt="xs" {...getStyles("error")}>
					{failure}
				</Text>
			)}
		</Paper>
	);
});

PaymentMethodCard.displayName = "mantine-saas-kit/PaymentMethodCard";
