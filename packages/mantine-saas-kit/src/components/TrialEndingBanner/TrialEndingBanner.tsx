import {
	Alert,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	Group,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconHourglass } from "@tabler/icons-react";
import {
	type DateLike,
	formatDate,
	type Tone,
	useAsyncAction,
	useBlocksSettings,
	useFormatSettings,
} from "mantine-blocks";
import { type ReactNode, useEffect, useState } from "react";
import classes from "./TrialEndingBanner.module.css";

export type TrialEndingBannerStylesNames = "root" | "inner" | "message" | "action";

export interface TrialEndingBannerProps
	extends BoxProps,
		StylesApiProps<TrialEndingBannerFactory>,
		ElementProps<"div", "title"> {
	/** When the trial ends */
	endsAt: DateLike;
	/** Shows a button to choose a plan. It may be async: the button stays pending and the banner shows the error if it throws. */
	onChoosePlan?: () => unknown;
	/** Shows a link to choose a plan, through the provider's `linkComponent`, in place of the button */
	choosePlanHref?: string;
	/** Days left from which the banner turns to a warning @default 3 */
	urgentDays?: number;
	/** The message, from the days left, negative once the trial has ended, and the end date. `null` days until the page knows today's date. */
	message?: (daysLeft: number | null, date: string) => ReactNode;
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
	message: (daysLeft: number | null, date: string) =>
		daysLeft === null
			? `Your trial ends on ${date}.`
			: daysLeft < 0
				? `Your trial ended on ${date}.`
				: daysLeft === 0
					? "Your trial ends today."
					: daysLeft === 1
						? "Your trial ends tomorrow."
						: `Your trial ends in ${daysLeft} days, on ${date}.`,
	choosePlanLabel: "Choose a plan",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<TrialEndingBannerProps>;

const day = 86_400_000;

const calendarDay = (time: number, timeZone?: string) =>
	Date.parse(
		new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(time),
	);

export const TrialEndingBanner = factory<TrialEndingBannerFactory>((_props) => {
	"use memo";

	const props = useProps("TrialEndingBanner", defaultProps, _props);
	const {
		endsAt,
		onChoosePlan,
		choosePlanHref,
		urgentDays,
		message,
		choosePlanLabel,
		icon,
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

	const getStyles = useStyles<TrialEndingBannerFactory>({
		name: "TrialEndingBanner",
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

	const [settings] = useFormatSettings();
	const { linkComponent: Link } = useBlocksSettings();
	const { pending, failure, run } = useAsyncAction(errorMessage);

	const [now, setNow] = useState<number | null>(null);

	useEffect(() => {
		setNow(Date.now());
	}, []);

	const end = new Date(endsAt).getTime();
	const daysLeft =
		now === null ? null : Math.round((calendarDay(end, settings.timeZone) - calendarDay(now, settings.timeZone)) / day);
	const tone: Tone = daysLeft === null || daysLeft > urgentDays ? "info" : daysLeft >= 0 ? "warning" : "danger";

	const action = choosePlanHref ? (
		<Button
			size="compact-sm"
			color={tone}
			renderRoot={(root) => <Link {...root} href={choosePlanHref} />}
			{...getStyles("action")}
		>
			{choosePlanLabel}
		</Button>
	) : onChoosePlan ? (
		<Button size="compact-sm" color={tone} loading={pending} onClick={() => run(onChoosePlan)} {...getStyles("action")}>
			{choosePlanLabel}
		</Button>
	) : null;

	return (
		<Alert
			role="status"
			color={tone}
			variant="light"
			icon={icon ?? <IconHourglass size="1.25em" aria-hidden />}
			radius={0}
			py="xs"
			{...getStyles("root")}
			{...others}
		>
			<Group gap="sm" justify="space-between" wrap="nowrap" {...getStyles("inner")}>
				<Text size="sm" inherit {...getStyles("message")}>
					{message(daysLeft, formatDate(endsAt, "date", settings.locale, settings.timeZone, settings))}
					{failure && (
						<Text span size="sm" c="danger" role="alert" display="block">
							{failure}
						</Text>
					)}
				</Text>
				{action}
			</Group>
		</Alert>
	);
});

TrialEndingBanner.classes = classes;
TrialEndingBanner.displayName = "mantine-saas-kit/TrialEndingBanner";
