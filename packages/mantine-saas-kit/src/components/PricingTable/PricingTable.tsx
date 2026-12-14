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
import { useAsyncAction } from "mantine-blocks";
import { type ReactNode, useState } from "react";
import classes from "./PricingTable.module.css";

export interface PricingPlan {
	id: string;
	name: string;
	/** Already formatted, such as "€29" or "Free". With `intervals`, a price per interval such as `{ month: "€29", year: "€24" }`. */
	price: string | Record<string, string>;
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
	disabledReason?: string;
}

export type PricingTableStylesNames =
	| "root"
	| "plan"
	| "header"
	| "title"
	| "description"
	| "price"
	| "list"
	| "footer";

export interface PricingTableProps
	extends Omit<SimpleGridProps, "children" | "onSelect" | "classNames" | "styles" | "vars" | "unstyled" | "attributes">,
		StylesApiProps<PricingTableFactory>,
		ElementProps<"div", "children" | "onSelect" | "defaultValue"> {
	plans: PricingPlan[];
	/** Billing intervals to switch between, such as monthly and yearly, shown over the plans */
	intervals?: { value: string; label: string }[];
	interval?: string;
	/** @default the first interval */
	defaultInterval?: string;
	onIntervalChange?: (interval: string) => void;
	/** The plan the customer is on, which says so in place of its button */
	currentPlan?: string;
	/** Runs when a plan's button is clicked, pending while it does. Without it, the plans have no button. */
	onSelect?: (plan: PricingPlan) => unknown;
	/** Draws a plan's card above its button, in place of the name, the price and the features */
	renderPlan?: (plan: PricingPlan, state: { current: boolean; interval: string | undefined }) => ReactNode;
	/** @default (name) => `Choose ${name}` */
	selectLabel?: (name: string) => string;
	/** @default "Current plan" */
	currentLabel?: string;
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
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<PricingTableProps>;

const at = (value: string | Record<string, string> | undefined, interval: string | undefined) =>
	typeof value === "object" ? value[interval ?? ""] : value;

const columnsFor = (count: number) => ({ base: 1, [`${count * 220}px`]: count });

export const PricingTable = factory<PricingTableFactory>((_props) => {
	"use memo";

	const props = useProps("PricingTable", defaultProps, _props);
	const {
		plans,
		intervals,
		interval,
		defaultInterval,
		onIntervalChange,
		currentPlan,
		onSelect,
		renderPlan,
		selectLabel,
		currentLabel,
		errorMessage,
		cols,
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
		defaultValue: defaultInterval ?? intervals?.[0]?.value,
		onChange: onIntervalChange,
	});

	const [selectedId, setSelectedId] = useState<string | null>(null);
	const { pending, failure, run } = useAsyncAction(errorMessage);

	return (
		<Stack gap="sm">
			{intervals && <SegmentedControl data={intervals} value={shownInterval} onChange={setShownInterval} mx="auto" />}

			<SimpleGrid cols={cols ?? columnsFor(Math.min(plans.length, 4))} {...getStyles("root")} {...others}>
				{plans.map((plan) => {
					const current = plan.id === currentPlan;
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
										<Group gap="xs" justify="space-between" wrap="nowrap">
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
										<Text fz={32} fw={700} lh={1}>
											{at(plan.price, shownInterval)}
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
														<ThemeIcon size={18} radius="xl" variant="light" color={included ? "success" : "neutral"}>
															{included ? <IconCheck size={12} aria-hidden /> : <IconMinus size={12} aria-hidden />}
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
								<Group gap={6} justify="center" mih={36} c="dimmed" {...getStyles("footer")}>
									<IconCheck size={16} aria-hidden />
									<Text size="sm" fw={500}>
										{currentLabel}
									</Text>
								</Group>
							)}

							{onSelect && !current && (
								<div {...getStyles("footer")}>
									<Button
										fullWidth
										variant={plan.featured ? "filled" : "default"}
										disabled={plan.disabledReason !== undefined || (pending && selectedId !== plan.id)}
										loading={pending && selectedId === plan.id}
										onClick={() => {
											setSelectedId(plan.id);
											run(() => onSelect(plan));
										}}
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
				<Text size="sm" c="danger" role="alert">
					{failure}
				</Text>
			)}
		</Stack>
	);
});

PricingTable.classes = classes;
PricingTable.displayName = "mantine-saas-kit/PricingTable";
