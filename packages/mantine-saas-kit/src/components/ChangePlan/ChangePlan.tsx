import { Alert, Button, type Factory, factory, Stack, type StylesApiProps, useProps, useStyles } from "@mantine/core";
import { type DialogStateProps, useAsyncAction, useDialogState } from "mantine-blocks";
import { type MouseEvent, type ReactElement, type ReactNode, useState } from "react";
import { DialogFrame } from "../../shared/DialogFrame";
import { PlanChangeSummary, type PlanChangeSummaryProps } from "../PlanChangeSummary/PlanChangeSummary";
import { type PricingPlan, PricingTable, type PricingTableProps } from "../PricingTable/PricingTable";

export type ChangePlanStylesNames = "body" | "plans" | "summary" | "error" | "actions";

/** What switching to a plan costs, as `PlanChangeSummary` shows it */
export type PlanChangePreview = Pick<PlanChangeSummaryProps, "from" | "to" | "lines" | "dueToday" | "nextRenewal">;

export interface ChangePlanProps extends DialogStateProps, StylesApiProps<ChangePlanFactory> {
	/** The trigger, usually a button, which opens the dialog on click. Without one, and without `opened`, a button labelled with the title opens it. */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** The plans to pick from, shown without their `badge` */
	plans: PricingPlan[];
	/** Billing intervals to switch between, such as monthly and yearly, shown over the plans */
	intervals?: { value: string; label: string }[];
	/** The plan the customer is on */
	currentPlan?: string;
	/** The interval the customer pays by, which the plans open on */
	currentInterval?: string;
	/** ISO 4217 code of the prices @default the provider's currency */
	currency?: string;
	/** What switching to the picked plan costs, shown before confirming. It may be async: the plan's button stays pending, and the error shows if it throws. */
	preview: (plan: PricingPlan, interval: string | undefined) => PlanChangePreview | Promise<PlanChangePreview>;
	/** Switches to the plan. It may be async: the dialog stays open and pending, and shows the error if it throws. */
	onConfirm: (plan: PricingPlan, interval: string | undefined) => unknown;
	/** Disables the trigger and shows why */
	disabledReason?: ReactNode;
	/** Props of the `PricingTable` it picks from, such as its labels */
	pricingTableProps?: Omit<
		Partial<PricingTableProps>,
		| "plans"
		| "intervals"
		| "interval"
		| "onIntervalChange"
		| "currentPlan"
		| "currentInterval"
		| "currency"
		| "onSelect"
	>;
	/** Props of the `PlanChangeSummary` it confirms with, such as its labels */
	planChangeSummaryProps?: Omit<
		Partial<PlanChangeSummaryProps>,
		keyof PlanChangePreview | "currency" | "onConfirm" | "onBack"
	>;
	/** @default "Change plan" */
	title?: ReactNode;
	/** @default "Confirm change" */
	confirmLabel?: string;
	/** @default "Back" */
	backLabel?: string;
	/** Accessible name of the close button @default "Close" */
	closeLabel?: string;
	/** Shown when `preview` or `onConfirm` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type ChangePlanFactory = Factory<{
	props: ChangePlanProps;
	stylesNames: ChangePlanStylesNames;
}>;

interface Choice {
	plan: PricingPlan;
	interval: string | undefined;
	summary: PlanChangePreview;
	session: number;
}

const defaultProps = {
	title: "Change plan",
	confirmLabel: "Confirm change",
	backLabel: "Back",
	closeLabel: "Close",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<ChangePlanProps>;

export const ChangePlan = factory<ChangePlanFactory>((_props) => {
	"use memo";

	const props = useProps("ChangePlan", defaultProps, _props);
	const {
		children,
		plans,
		intervals,
		currentPlan,
		currentInterval,
		currency,
		preview,
		onConfirm,
		disabledReason,
		title,
		confirmLabel,
		backLabel,
		closeLabel,
		pricingTableProps,
		planChangeSummaryProps,
		errorMessage,
		opened: openedProp,
		onOpen,
		onClose,
		classNames,
		styles,
		unstyled,
		vars,
		attributes,
	} = props;

	const getStyles = useStyles<ChangePlanFactory>({
		name: "ChangePlan",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });
	const [shownInterval, setShownInterval] = useState<string>();
	const [choice, setChoice] = useState<Choice | null>(null);
	const [session, setSession] = useState(0);

	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);

	const chosen = choice !== null && choice.session === session ? choice : null;

	const reset = () => {
		setSession((current) => current + 1);
		setChoice(null);
		setShownInterval(undefined);
		clearFailure();
	};

	const shownPlans = plans.map((plan) => ({ ...plan, badge: undefined }));

	const pick = async (shown: PricingPlan, interval: string | undefined) => {
		const plan = plans.find(({ id }) => id === shown.id) ?? shown;
		const summary = await preview(plan, interval);

		setChoice({ plan, interval, summary, session });
	};

	const confirm = (picked: Choice) =>
		run(async () => {
			await onConfirm(picked.plan, picked.interval);
			setOpened(false);
		});

	return (
		<DialogFrame
			trigger={children}
			withDefaultTrigger={openedProp === undefined}
			disabledReason={disabledReason}
			opened={opened}
			onChange={setOpened}
			onExitTransitionEnd={reset}
			size="xl"
			pending={pending}
			title={title}
			closeLabel={closeLabel}
			actions={
				chosen && (
					<>
						<Button
							disabled={pending}
							onClick={() => {
								clearFailure();
								setChoice(null);
							}}
						>
							{backLabel}
						</Button>
						<Button variant="filled" loading={pending} onClick={() => confirm(chosen)}>
							{confirmLabel}
						</Button>
					</>
				)
			}
			getStyles={getStyles}
		>
			<Stack gap="md" {...getStyles("body")}>
				{chosen ? (
					<PlanChangeSummary
						{...planChangeSummaryProps}
						{...chosen.summary}
						currency={currency}
						{...getStyles("summary", {
							className: planChangeSummaryProps?.className,
							style: planChangeSummaryProps?.style,
						})}
					/>
				) : (
					<PricingTable
						{...pricingTableProps}
						plans={shownPlans}
						intervals={intervals}
						interval={shownInterval}
						onIntervalChange={setShownInterval}
						currentPlan={currentPlan}
						currentInterval={currentInterval}
						currency={currency}
						onSelect={pick}
						errorMessage={errorMessage}
						{...getStyles("plans", { className: pricingTableProps?.className, style: pricingTableProps?.style })}
					/>
				)}

				{failure && (
					<Alert color="danger" variant="light" role="alert" {...getStyles("error")}>
						{failure}
					</Alert>
				)}
			</Stack>
		</DialogFrame>
	);
});

ChangePlan.displayName = "mantine-saas-kit/ChangePlan";
