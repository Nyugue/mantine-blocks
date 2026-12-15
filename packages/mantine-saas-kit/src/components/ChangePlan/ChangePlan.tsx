import { Alert, Button, type Factory, factory, Stack, type StylesApiProps, useProps, useStyles } from "@mantine/core";
import { type DialogStateProps, useAsyncAction, useDialogState } from "mantine-blocks";
import { type MouseEvent, type ReactElement, type ReactNode, useState } from "react";
import { DialogFrame } from "../../shared/DialogFrame";
import { PlanChangeSummary, type PlanChangeSummaryProps } from "../PlanChangeSummary/PlanChangeSummary";
import { type PricingPlan, PricingTable, type PricingTableProps } from "../PricingTable/PricingTable";

export type ChangePlanStylesNames = "body" | "plans" | "summary" | "error" | "actions";

/** What switching to a plan costs, as `PlanChangeSummary` shows it */
export type PlanChangePreview = Pick<PlanChangeSummaryProps, "from" | "to" | "lines" | "dueToday" | "nextRenewal">;

export interface ChangePlanProps
	extends DialogStateProps,
		Pick<PricingTableProps, "selectLabel" | "currentLabel" | "freeLabel" | "customPriceLabel">,
		Pick<PlanChangeSummaryProps, "priceLabel" | "fromLabel" | "toLabel" | "dueTodayLabel" | "nextRenewalLabel">,
		StylesApiProps<ChangePlanFactory> {
	/** The trigger, usually a button, which opens the dialog on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** The plans to pick from */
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
		selectLabel,
		currentLabel,
		freeLabel,
		customPriceLabel,
		priceLabel,
		fromLabel,
		toLabel,
		dueTodayLabel,
		nextRenewalLabel,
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

	const pick = async (plan: PricingPlan, interval: string | undefined) => {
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
							variant="default"
							disabled={pending}
							onClick={() => {
								clearFailure();
								setChoice(null);
							}}
						>
							{backLabel}
						</Button>
						<Button loading={pending} onClick={() => confirm(chosen)}>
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
						{...chosen.summary}
						currency={currency}
						priceLabel={priceLabel}
						fromLabel={fromLabel}
						toLabel={toLabel}
						dueTodayLabel={dueTodayLabel}
						nextRenewalLabel={nextRenewalLabel}
						{...getStyles("summary")}
					/>
				) : (
					<PricingTable
						plans={plans}
						intervals={intervals}
						interval={shownInterval}
						onIntervalChange={setShownInterval}
						currentPlan={currentPlan}
						currentInterval={currentInterval}
						currency={currency}
						onSelect={pick}
						selectLabel={selectLabel}
						currentLabel={currentLabel}
						freeLabel={freeLabel}
						customPriceLabel={customPriceLabel}
						errorMessage={errorMessage}
						{...getStyles("plans")}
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
