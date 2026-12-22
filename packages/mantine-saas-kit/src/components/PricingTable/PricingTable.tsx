import {
	Badge,
	Button,
	Card,
	type ElementProps,
	type Factory,
	factory,
	Group,
	List,
	SegmentedControl,
	SimpleGrid,
	type SimpleGridProps,
	Stack,
	type StylesApiProps,
	Text,
	ThemeIcon,
	Title,
	useProps,
	useStyles,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { IconCheck, IconMinus } from "@tabler/icons-react";
import { currencyFractionDigits, formatMoney, useAsyncAction, useFormatSettings } from "mantine-blocks";
import type { ReactNode } from "react";
import classes from "./PricingTable.module.css";

export interface PricingPlan {
	id: string;
	name: string;
	/** In the currency's smallest unit, such as cents: `2900` shows €29 and `0` shows `freeLabel`. With `intervals`, one per interval, such as `{ month: 2900, year: 2400 }`. Without it, the plan shows `customPriceLabel`, as for a plan sold by quote. */
	price?: number | Record<string, number>;
	/** After the price, such as "per seat, per month", or one per interval */
	period?: string | Record<string, string>;
	description?: ReactNode;
	/** What the plan gives. One with `included: false` shows as left out. */
	features: (string | { label: string; included?: boolean })[];
	/** Sets the plan apart, as the one to pick */
	featured?: boolean;
	/** Beside the name, such as "Most popular" */
	badge?: string;
	/** Its button's text @default `selectLabel(name)` */
	actionLabel?: string;
	/** Disables its button and shows why under it */
	disabledReason?: ReactNode;
}

export type PricingTableStylesNames =
	| "root"
	| "plan"
	| "header"
	| "title"
	| "description"
	| "price"
	| "list"
	| "footer"
	| "error";

export interface PricingTableProps
	extends Omit<SimpleGridProps, "children" | "onSelect" | "classNames" | "styles" | "vars" | "unstyled" | "attributes">,
		StylesApiProps<PricingTableFactory>,
		ElementProps<"div", "children" | "onSelect" | "defaultValue"> {
	plans: PricingPlan[];
	/** ISO 4217 code of the prices @default the provider's currency */
	currency?: string;
	/** Billing intervals to switch between, such as monthly and yearly, shown over the plans */
	intervals?: { value: string; label: string }[];
	interval?: string;
	/** @default `currentInterval`, or the first interval */
	defaultInterval?: string;
	onIntervalChange?: (interval: string) => void;
	/** The plan the customer is on, which says so in place of its button */
	currentPlan?: string;
	/** The interval the customer pays by: `currentPlan` says so only while this interval shows */
	currentInterval?: string;
	/** Runs with the plan and the interval shown when a plan's button is clicked, pending while it does, as a read: picking a plan doesn't refresh the app's queries, while the change it leads to does. Without it, the plans have no button. */
	onSelect?: (plan: PricingPlan, interval: string | undefined) => unknown;
	/** Draws a plan's card above its button, in place of the name, the price and the features */
	renderPlan?: (plan: PricingPlan, state: { current: boolean; interval: string | undefined }) => ReactNode;
	/** @default (name) => `Choose ${name}` */
	selectLabel?: (name: string) => string;
	/** @default "Current plan" */
	currentLabel?: string;
	/** A price of 0 @default "Free" */
	freeLabel?: string;
	/** A plan without a price @default "Custom" */
	customPriceLabel?: string;
	/** Shown when `onSelect` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type PricingTableFactory = Factory<{
	props: PricingTableProps;
	ref: HTMLDivElement;
	stylesNames: PricingTableStylesNames;
}>;

const defaultProps = {
	type: "container",
	spacing: "md",
	selectLabel: (name: string) => `Choose ${name}`,
	currentLabel: "Current plan",
	freeLabel: "Free",
	customPriceLabel: "Custom",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<PricingTableProps>;

const at = <Value,>(value: Value | Record<string, Value> | undefined, interval: string | undefined) =>
	typeof value === "object" && value !== null
		? (value as Record<string, Value>)[interval ?? ""]
		: (value as Value | undefined);

/** A column more for every 200px of the container, in rows as even as can be, so no plan sits alone on the last row */
const columnsFor = (count: number) => {
	const columns: Record<string, number> = { base: 1 };

	for (let fit = 2; fit <= count; fit++) {
		const perRow = Math.ceil(count / Math.ceil(count / fit));

		if (count % perRow !== 1) {
			columns[`${fit * 200}px`] = perRow;
		}
	}

	return columns;
};

export const PricingTable = factory<PricingTableFactory>((_props) => {
	"use memo";

	const props = useProps("PricingTable", defaultProps, _props);
	const {
		plans,
		currency,
		intervals,
		interval,
		defaultInterval,
		onIntervalChange,
		currentPlan,
		currentInterval,
		onSelect,
		renderPlan,
		selectLabel,
		currentLabel,
		freeLabel,
		customPriceLabel,
		errorMessage,
		cols,
		type,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<PricingTableFactory>({
		name: "PricingTable",
		classes,
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [shownInterval, setShownInterval] = useUncontrolled({
		value: interval,
		defaultValue: defaultInterval ?? currentInterval ?? intervals?.[0]?.value,
		onChange: onIntervalChange,
	});

	const [settings] = useFormatSettings();
	const priceText = (amount: number | undefined) => {
		if (amount === undefined) {
			return customPriceLabel;
		}

		if (amount === 0) {
			return freeLabel;
		}

		const code = currency ?? settings.currency;
		const whole = amount % 10 ** currencyFractionDigits(code, settings.locale) === 0;

		return formatMoney(amount, code, settings.locale, { decimals: whole ? 0 : undefined });
	};

	const { pending, failure, key: selectedId, run } = useAsyncAction<string>(errorMessage, { readOnly: true });

	return (
		<Stack gap="sm">
			{intervals && <SegmentedControl data={intervals} value={shownInterval} onChange={setShownInterval} mx="auto" />}

			<SimpleGrid
				type={type ?? (cols === undefined ? "container" : undefined)}
				cols={cols ?? columnsFor(plans.length)}
				{...getStyles("root")}
				{...others}
			>
				{plans.map((plan) => {
					const current =
						plan.id === currentPlan && (currentInterval === undefined || currentInterval === shownInterval);
					const period = at(plan.period, shownInterval);

					return (
						<Card
							key={plan.id}
							withBorder
							padding="lg"
							data-with-action={onSelect ? true : undefined}
							{...getStyles("plan", {
								style: plan.featured ? { borderColor: "var(--mantine-primary-color-filled)" } : undefined,
							})}
						>
							{renderPlan ? (
								renderPlan(plan, { current, interval: shownInterval })
							) : (
								<>
									<div {...getStyles("header")}>
										<Group gap="xs" justify="space-between">
											<Title order={3} size="h4" {...getStyles("title")}>
												{plan.name}
											</Title>
											{plan.badge && <Badge variant="light">{plan.badge}</Badge>}
										</Group>
										{plan.description && (
											<Text size="sm" c="dimmed" mt={4} {...getStyles("description")}>
												{plan.description}
											</Text>
										)}
									</div>

									<Group gap="xs" align="baseline" {...getStyles("price")}>
										<Text fz="h1" fw={600} lh={1}>
											{priceText(at(plan.price, shownInterval))}
										</Text>
										{period && (
											<Text size="sm" c="dimmed">
												{period}
											</Text>
										)}
									</Group>

									<List spacing={6} size="sm" center pl={0} {...getStyles("list")}>
										{plan.features.map((feature) => {
											const { label, included = true } = typeof feature === "string" ? { label: feature } : feature;

											return (
												<List.Item
													key={label}
													c={included ? undefined : "dimmed"}
													icon={
														<ThemeIcon size="xs" radius="xl" variant="light" color={included ? "success" : "neutral"}>
															{included ? <IconCheck size="70%" aria-hidden /> : <IconMinus size="70%" aria-hidden />}
														</ThemeIcon>
													}
												>
													{label}
												</List.Item>
											);
										})}
									</List>
								</>
							)}

							{onSelect && current && (
								<div {...getStyles("footer")}>
									<Button fullWidth disabled leftSection={<IconCheck size="1em" aria-hidden />}>
										{currentLabel}
									</Button>
								</div>
							)}

							{onSelect && !current && (
								<div {...getStyles("footer")}>
									<Button
										fullWidth
										variant={plan.featured ? "filled" : undefined}
										disabled={Boolean(plan.disabledReason) || (pending && selectedId !== plan.id)}
										loading={pending && selectedId === plan.id}
										onClick={() => run(() => onSelect(plan, shownInterval), plan.id)}
									>
										{plan.actionLabel ?? selectLabel(plan.name)}
									</Button>
									{plan.disabledReason && (
										<Text size="xs" c="dimmed" ta="center" mt={6}>
											{plan.disabledReason}
										</Text>
									)}
								</div>
							)}
						</Card>
					);
				})}
			</SimpleGrid>

			{failure && (
				<Text size="sm" c="danger" role="alert" {...getStyles("error")}>
					{failure}
				</Text>
			)}
		</Stack>
	);
});

PricingTable.classes = classes;
PricingTable.displayName = "mantine-saas-kit/PricingTable";
