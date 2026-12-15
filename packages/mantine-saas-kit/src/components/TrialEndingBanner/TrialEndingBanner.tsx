import { type Factory, factory, useProps } from "@mantine/core";
import { IconHourglass } from "@tabler/icons-react";
import {
	type DateLike,
	daysBetween,
	formatDate,
	formatNumber,
	SystemBanner,
	type SystemBannerProps,
	type SystemBannerStylesNames,
	type Tone,
	useFormatSettings,
	useNow,
} from "mantine-blocks";
import type { ReactNode } from "react";

export type TrialEndingBannerStylesNames = SystemBannerStylesNames;

export interface TrialEndingBannerProps extends Omit<SystemBannerProps, "kind" | "tone" | "children" | "action"> {
	/** When the trial ends. Nothing shows without a valid date. */
	endsAt: DateLike | null | undefined;
	/** Shows a button to choose a plan. It may be async: the button stays pending and the banner shows the error if it throws. */
	onChoosePlan?: () => unknown;
	/** Shows a link to choose a plan, through the provider's `linkComponent`, in place of the button */
	choosePlanHref?: string;
	/** Days left from which the banner turns to a warning @default 3 */
	urgentDays?: number;
	/** The message, from the days left, negative once the trial has ended, formatted, and the end date. `null` days until the page knows today's date. */
	message?: (daysLeft: number | null, formattedDaysLeft: string, date: string) => ReactNode;
	/** @default "Choose a plan" */
	choosePlanLabel?: string;
	/** @default an hourglass */
	icon?: ReactNode;
	/** Shown when `onChoosePlan` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type TrialEndingBannerFactory = Factory<{
	props: TrialEndingBannerProps;
	ref: HTMLDivElement;
	stylesNames: TrialEndingBannerStylesNames;
}>;

const defaultProps = {
	urgentDays: 3,
	message: (daysLeft: number | null, formattedDaysLeft: string, date: string) =>
		daysLeft === null
			? `Your trial ends on ${date}.`
			: daysLeft < 0
				? `Your trial ended on ${date}.`
				: daysLeft === 0
					? "Your trial ends today."
					: daysLeft === 1
						? "Your trial ends tomorrow."
						: `Your trial ends in ${formattedDaysLeft} days, on ${date}.`,
	choosePlanLabel: "Choose a plan",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<TrialEndingBannerProps>;

export const TrialEndingBanner = factory<TrialEndingBannerFactory>((_props) => {
	"use memo";

	const { endsAt, onChoosePlan, choosePlanHref, urgentDays, message, choosePlanLabel, icon, ...others } = useProps(
		"TrialEndingBanner",
		defaultProps,
		_props,
	);

	const [settings] = useFormatSettings();

	const now = useNow();

	const end = endsAt == null || endsAt === "" ? Number.NaN : new Date(endsAt).getTime();

	if (Number.isNaN(end)) return null;

	const days = now === null ? null : daysBetween(now, end, settings.timeZone);
	const daysLeft = days === null || now === null ? null : end <= now ? Math.min(days, -1) : days;
	const tone: Tone = daysLeft === null || daysLeft > urgentDays ? "info" : daysLeft >= 0 ? "warning" : "danger";

	const action = choosePlanHref
		? { label: choosePlanLabel, href: choosePlanHref }
		: onChoosePlan && { label: choosePlanLabel, run: onChoosePlan };

	return (
		<SystemBanner
			__staticSelector="TrialEndingBanner"
			tone={tone}
			icon={icon ?? <IconHourglass size="1.25em" aria-hidden />}
			action={action}
			{...others}
		>
			{message(
				daysLeft,
				daysLeft === null ? "" : formatNumber(Math.abs(daysLeft), { locale: settings.locale }),
				formatDate(end, "date", settings.locale, settings.timeZone, settings),
			)}
		</SystemBanner>
	);
});

TrialEndingBanner.displayName = "mantine-saas-kit/TrialEndingBanner";
