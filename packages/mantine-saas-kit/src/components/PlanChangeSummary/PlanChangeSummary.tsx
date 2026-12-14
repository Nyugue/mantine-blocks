import {
	Alert,
	Box,
	type BoxProps,
	Button,
	Center,
	Divider,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Paper,
	Stack,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconArrowRight } from "@tabler/icons-react";
import { type DateLike, formatDate, formatMoney, MoneyText, useAsyncAction, useFormatSettings } from "mantine-blocks";
import type { ReactNode } from "react";
import type { BillingPrice } from "../BillingOverview/BillingOverview";

export interface PlanSummary {
	name: ReactNode;
	price?: BillingPrice;
}

export interface PlanChangeLine {
	label: ReactNode;
	/** In the currency's smallest unit, negative for a credit */
	amount: number;
}

export type PlanChangeSummaryStylesNames =
	| "root"
	| "plans"
	| "plan"
	| "lines"
	| "line"
	| "total"
	| "renewal"
	| "footer";

export interface PlanChangeSummaryProps
	extends BoxProps,
		StylesApiProps<PlanChangeSummaryFactory>,
		ElementProps<"div"> {
	/** The plan the customer is on */
	from: PlanSummary;
	/** The plan they switch to */
	to: PlanSummary;
	/** What makes up the amount due today, such as the unused time on the current plan as a credit */
	lines?: PlanChangeLine[];
	/** In the currency's smallest unit */
	dueToday: number;
	currency: string;
	/** What the new plan costs at its next renewal, and when */
	nextRenewal?: { amount: number; date: DateLike };
	/** Changes the plan. It may be async: the button stays pending and the error shows if it throws. */
	onConfirm: () => unknown;
	/** Shows a button to go back, such as to close the modal */
	onCancel?: () => void;
	/** @default (amount, interval) => interval ? `${amount} / ${interval}` : amount */
	priceLabel?: (amount: string, interval: string | undefined) => string;
	/** Above the plan the customer is on @default "Current plan" */
	fromLabel?: string;
	/** Above the plan they switch to @default "New plan" */
	toLabel?: string;
	/** @default "Due today" */
	dueTodayLabel?: string;
	/** @default (amount, date) => `Then ${amount} on ${date}` */
	nextRenewalLabel?: (amount: string, date: string) => string;
	/** @default "Confirm change" */
	confirmLabel?: string;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** Shown when `onConfirm` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type PlanChangeSummaryFactory = Factory<{
	props: PlanChangeSummaryProps;
	ref: HTMLDivElement;
	stylesNames: PlanChangeSummaryStylesNames;
}>;

const defaultProps = {
	priceLabel: (amount: string, interval: string | undefined) => (interval ? `${amount} / ${interval}` : amount),
	fromLabel: "Current plan",
	toLabel: "New plan",
	dueTodayLabel: "Due today",
	nextRenewalLabel: (amount: string, date: string) => `Then ${amount} on ${date}`,
	confirmLabel: "Confirm change",
	cancelLabel: "Cancel",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<PlanChangeSummaryProps>;

export const PlanChangeSummary = factory<PlanChangeSummaryFactory>((_props) => {
	"use memo";

	const props = useProps("PlanChangeSummary", defaultProps, _props);
	const {
		from,
		to,
		lines,
		dueToday,
		currency,
		nextRenewal,
		onConfirm,
		onCancel,
		priceLabel,
		fromLabel,
		toLabel,
		dueTodayLabel,
		nextRenewalLabel,
		confirmLabel,
		cancelLabel,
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

	const getStyles = useStyles<PlanChangeSummaryFactory>({
		name: "PlanChangeSummary",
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

	const plan = (summary: PlanSummary, label: string, current: boolean) => (
		<Paper
			withBorder
			p="sm"
			flex={1}
			{...getStyles("plan", {
				style: current ? undefined : { borderColor: "var(--mantine-primary-color-filled)" },
			})}
		>
			<Text size="xs" c="dimmed">
				{label}
			</Text>
			<Text fw={500}>{summary.name}</Text>
			{summary.price && (
				<Text size="sm" c="dimmed">
					{priceLabel(
						formatMoney(summary.price.amount, summary.price.currency, settings.locale),
						summary.price.interval,
					)}
				</Text>
			)}
		</Paper>
	);

	return (
		<Box {...getStyles("root")} {...others}>
			<Stack gap="md">
				<Group gap="xs" wrap="nowrap" align="stretch" {...getStyles("plans")}>
					{plan(from, fromLabel, true)}
					<Center c="dimmed">
						<IconArrowRight size="1.2em" aria-hidden />
					</Center>
					{plan(to, toLabel, false)}
				</Group>

				{lines && lines.length > 0 && (
					<Stack gap={6} {...getStyles("lines")}>
						{lines.map((line, index) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: lines are static and never reorder
							<Group key={index} justify="space-between" gap="md" wrap="nowrap" {...getStyles("line")}>
								<Text size="sm">{line.label}</Text>
								<MoneyText size="sm" value={line.amount} currency={currency} />
							</Group>
						))}
					</Stack>
				)}

				<div>
					<Divider mb="sm" />
					<Group justify="space-between" gap="md" wrap="nowrap" {...getStyles("total")}>
						<Text fw={600}>{dueTodayLabel}</Text>
						<MoneyText fw={600} value={dueToday} currency={currency} />
					</Group>
					{nextRenewal && (
						<Text size="sm" c="dimmed" mt={4} {...getStyles("renewal")}>
							{nextRenewalLabel(
								formatMoney(nextRenewal.amount, currency, settings.locale),
								formatDate(nextRenewal.date, "date", settings.locale, settings.timeZone, settings),
							)}
						</Text>
					)}
				</div>

				{failure && (
					<Alert color="danger" variant="light" role="alert">
						{failure}
					</Alert>
				)}

				<Group justify="flex-end" gap="sm" {...getStyles("footer")}>
					{onCancel && (
						<Button variant="default" disabled={pending} onClick={onCancel}>
							{cancelLabel}
						</Button>
					)}
					<Button loading={pending} onClick={() => run(onConfirm)}>
						{confirmLabel}
					</Button>
				</Group>
			</Stack>
		</Box>
	);
});

PlanChangeSummary.displayName = "mantine-saas-kit/PlanChangeSummary";
