import {
	Box,
	type BoxProps,
	Button,
	Divider,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Paper,
	SimpleGrid,
	Stat,
	type StylesApiProps,
	Text,
	Title,
	useProps,
	useStyles,
} from "@mantine/core";
import { type DateLike, formatDate, formatMoney, StatusBadge, useAsyncAction, useFormatSettings } from "mantine-blocks";
import type { ReactNode } from "react";
import { saasStatuses } from "../../shared/statuses";
import {
	type PaymentMethod,
	PaymentMethodCard,
	type PaymentMethodCardProps,
} from "../PaymentMethodCard/PaymentMethodCard";

export interface BillingPrice {
	/** In the currency's smallest unit, such as cents */
	amount: number;
	/** Such as "month" or "year", which `priceLabel` puts in words */
	interval?: string;
}

export type BillingOverviewStylesNames =
	| "root"
	| "header"
	| "title"
	| "price"
	| "action"
	| "figures"
	| "paymentMethod"
	| "error";

export interface BillingOverviewProps extends BoxProps, StylesApiProps<BillingOverviewFactory>, ElementProps<"div"> {
	/** The plan's name */
	plan: ReactNode;
	/** The subscription's status, such as "active" or "past_due" */
	status?: string;
	/** Colours come from `BlocksProvider`'s `statuses` under this name @default "subscription" */
	statusNamespace?: string;
	/** Shown in the status badge, by status @default the status in words */
	statusLabels?: Record<string, string>;
	price?: BillingPrice;
	/** ISO 4217 code of the amounts @default the provider's currency */
	currency?: string;
	/** When the plan renews */
	renewsAt?: DateLike;
	/** When the plan ends, such as after it was cancelled, in place of `renewsAt` */
	endsAt?: DateLike;
	nextInvoice?: { amount: number; dueAt: DateLike };
	/** The method the plan is paid with, `null` when there's none on file */
	paymentMethod?: PaymentMethod | null;
	/** Shows a button to change plan, which may be async: it stays pending and shows the error if it throws */
	onChangePlan?: () => unknown;
	/** Shows a button to update the payment method, which may be async */
	onUpdatePayment?: () => unknown;
	/** Props of the `PaymentMethodCard`, such as its labels */
	paymentMethodProps?: Omit<Partial<PaymentMethodCardProps>, "method" | "onUpdate">;
	/** Under the figures, such as usage meters */
	children?: ReactNode;
	/** @default (amount, interval) => interval ? `${amount} / ${interval}` : amount */
	priceLabel?: (amount: string, interval: string | undefined) => string;
	/** @default (date) => `Renews on ${date}` */
	renewsLabel?: (date: string) => string;
	/** @default (date) => `Ends on ${date}` */
	endsLabel?: (date: string) => string;
	/** @default "Next invoice" */
	nextInvoiceLabel?: string;
	/** @default "Due on" */
	dueLabel?: string;
	/** @default "Payment method" */
	paymentMethodLabel?: string;
	/** @default "Change plan" */
	changePlanLabel?: string;
	/** Shown when `onChangePlan` or `onUpdatePayment` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type BillingOverviewFactory = Factory<{
	props: BillingOverviewProps;
	ref: HTMLDivElement;
	stylesNames: BillingOverviewStylesNames;
}>;

const defaultProps = {
	statusNamespace: "subscription",
	priceLabel: (amount: string, interval: string | undefined) => (interval ? `${amount} / ${interval}` : amount),
	renewsLabel: (date: string) => `Renews on ${date}`,
	endsLabel: (date: string) => `Ends on ${date}`,
	nextInvoiceLabel: "Next invoice",
	dueLabel: "Due on",
	paymentMethodLabel: "Payment method",
	changePlanLabel: "Change plan",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<BillingOverviewProps>;

export const BillingOverview = factory<BillingOverviewFactory>((_props) => {
	"use memo";

	const props = useProps("BillingOverview", defaultProps, _props);
	const {
		plan,
		status,
		statusNamespace,
		statusLabels,
		price,
		currency,
		renewsAt,
		endsAt,
		nextInvoice,
		paymentMethod,
		onChangePlan,
		onUpdatePayment,
		paymentMethodProps,
		children,
		priceLabel,
		renewsLabel,
		endsLabel,
		nextInvoiceLabel,
		dueLabel,
		paymentMethodLabel,
		changePlanLabel,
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

	const getStyles = useStyles<BillingOverviewFactory>({
		name: "BillingOverview",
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

	const [settings] = useFormatSettings();
	const { pending, failure, run } = useAsyncAction(errorMessage);
	const date = (value: DateLike) => formatDate(value, "date", settings.locale, settings.timeZone, settings);
	const money = (amount: number) => formatMoney(amount, currency ?? settings.currency, settings.locale);

	const term = () => {
		if (endsAt != null) {
			return endsLabel(date(endsAt));
		}

		if (renewsAt != null) {
			return renewsLabel(date(renewsAt));
		}

		return undefined;
	};

	const summary = [price && priceLabel(money(price.amount), price.interval), term()].filter(Boolean);

	return (
		<Paper withBorder p="lg" {...getStyles("root")} {...others}>
			<Group justify="space-between" align="flex-start" gap="md" {...getStyles("header")}>
				<div>
					<Group gap="xs">
						<Title order={3} size="h4" {...getStyles("title")}>
							{plan}
						</Title>
						{status && (
							<StatusBadge namespace={statusNamespace} colors={saasStatuses.subscription} value={status}>
								{statusLabels?.[status]}
							</StatusBadge>
						)}
					</Group>
					{summary.length > 0 && (
						<Text size="sm" c="dimmed" mt={4} {...getStyles("price")}>
							{summary.join(" · ")}
						</Text>
					)}
				</div>

				{onChangePlan && (
					<Button variant="default" loading={pending} onClick={() => run(onChangePlan)} {...getStyles("action")}>
						{changePlanLabel}
					</Button>
				)}
			</Group>

			{failure && (
				<Text size="sm" c="danger" role="alert" mt="xs" {...getStyles("error")}>
					{failure}
				</Text>
			)}

			{nextInvoice && (
				<SimpleGrid cols={{ base: 1, xs: 2 }} mt="lg" {...getStyles("figures")}>
					<Stat size="sm" label={nextInvoiceLabel} value={money(nextInvoice.amount)} />
					<Stat size="sm" label={dueLabel} value={date(nextInvoice.dueAt)} />
				</SimpleGrid>
			)}

			{children && <Box mt="lg">{children}</Box>}

			{paymentMethod !== undefined && (
				<>
					<Divider my="lg" />
					<Text size="sm" fw={500} mb="xs">
						{paymentMethodLabel}
					</Text>
					<PaymentMethodCard
						withBorder={false}
						p={0}
						errorMessage={errorMessage}
						{...paymentMethodProps}
						method={paymentMethod}
						onUpdate={onUpdatePayment}
						{...getStyles("paymentMethod", {
							className: paymentMethodProps?.className,
							style: paymentMethodProps?.style,
						})}
					/>
				</>
			)}
		</Paper>
	);
});

BillingOverview.displayName = "mantine-saas-kit/BillingOverview";
