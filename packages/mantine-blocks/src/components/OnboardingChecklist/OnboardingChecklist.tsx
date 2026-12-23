import {
	Anchor,
	type BoxProps,
	CloseButton,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Progress,
	Stack,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconCircleCheckFilled, IconCircleDashed } from "@tabler/icons-react";
import type { ElementType, ReactNode } from "react";
import { formatNumber } from "../../core/format";
import { useAsyncAction } from "../../shared/asyncAction";
import { linkRoot } from "../../shared/linkRoot";
import { useBlocksSettings, useFormatSettings } from "../../theme/BlocksProvider";
import { ListRow } from "../ListRow/ListRow";
import { Panel, type PanelProps } from "../Panel/Panel";
import classes from "./OnboardingChecklist.module.css";

export interface OnboardingStep {
	id: string | number;
	label: ReactNode;
	/** Under the label, such as what the step is for */
	description?: ReactNode;
	done?: boolean;
	/** Where the step is done, which makes its label a link until it's done */
	href?: string;
	target?: string;
	/** Runs on a click on the label, on its own or with `href` */
	onClick?: () => void;
}

export type OnboardingChecklistStylesNames = "root" | "progress" | "completed" | "steps" | "step" | "icon";

export interface OnboardingChecklistProps
	extends BoxProps,
		Pick<PanelProps, "withBorder" | "padding" | "radius" | "shadow">,
		StylesApiProps<OnboardingChecklistFactory>,
		ElementProps<"div", "title"> {
	/** The first things to do, in order */
	steps: OnboardingStep[];
	/** @default "Get started" */
	title?: ReactNode;
	/** Under the title */
	description?: ReactNode;
	/** Adds a close button, which calls this. Hiding the card is the app's. It may be async: the button waits, and the card shows the error if it throws. */
	onDismiss?: () => unknown;
	/** Shown over the steps once all of them are done. Without it, the checklist renders nothing then. */
	completedMessage?: ReactNode;
	/** Beside the bar, from the steps done and their number @default (done, total, formattedDone, formattedTotal) => `${formattedDone} of ${formattedTotal} done` */
	progressLabel?: (done: number, total: number, formattedDone: string, formattedTotal: string) => string;
	/** Names a done step's icon to screen readers @default "Done" */
	doneLabel?: string;
	/** Accessible name of the close button @default "Dismiss" */
	dismissLabel?: string;
	/** Shown when `onDismiss` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type OnboardingChecklistFactory = Factory<{
	props: OnboardingChecklistProps;
	ref: HTMLDivElement;
	stylesNames: OnboardingChecklistStylesNames;
}>;

const defaultProps = {
	title: "Get started",
	progressLabel: (_done: number, _total: number, formattedDone: string, formattedTotal: string) =>
		`${formattedDone} of ${formattedTotal} done`,
	doneLabel: "Done",
	dismissLabel: "Dismiss",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<OnboardingChecklistProps>;

function stepLabel({ label, done, href, target, onClick }: OnboardingStep, Link: ElementType) {
	if (done || (href === undefined && !onClick)) {
		return label;
	}

	if (href === undefined) {
		return (
			<Anchor component="button" type="button" inherit onClick={onClick}>
				{label}
			</Anchor>
		);
	}

	return (
		<Anchor inherit renderRoot={linkRoot(Link, { href, target })} onClick={onClick}>
			{label}
		</Anchor>
	);
}

export const OnboardingChecklist = factory<OnboardingChecklistFactory>((_props) => {
	"use memo";

	const props = useProps("OnboardingChecklist", defaultProps, _props);
	const {
		steps,
		title,
		description,
		onDismiss,
		completedMessage,
		progressLabel,
		doneLabel,
		dismissLabel,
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

	const getStyles = useStyles<OnboardingChecklistFactory>({
		name: "OnboardingChecklist",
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

	const { linkComponent } = useBlocksSettings();
	const [{ locale }] = useFormatSettings();
	const { pending, failure, run } = useAsyncAction(errorMessage);

	const total = steps.length;
	const done = steps.filter((step) => step.done).length;
	const progress = progressLabel(done, total, formatNumber(done, { locale }), formatNumber(total, { locale }));
	const complete = total > 0 && done === total;

	if (complete && !completedMessage) {
		return null;
	}

	return (
		<Panel
			title={title}
			description={description}
			actions={onDismiss && <CloseButton aria-label={dismissLabel} disabled={pending} onClick={() => run(onDismiss)} />}
			{...getStyles("root")}
			{...others}
		>
			<Stack gap="md">
				{failure && (
					<Text c="danger" role="alert">
						{failure}
					</Text>
				)}

				<Group gap="sm" wrap="nowrap" {...getStyles("progress")}>
					<Progress value={total === 0 ? 0 : (done / total) * 100} flex={1} aria-label={progress} />
					<Text size="detail" c="dimmed" aria-hidden>
						{progress}
					</Text>
				</Group>

				{complete && <Text {...getStyles("completed")}>{completedMessage}</Text>}

				<ul {...getStyles("steps")}>
					{steps.map((step) => (
						<ListRow
							key={step.id}
							component="li"
							mod={{ done: step.done }}
							c={step.done ? "dimmed" : undefined}
							label={stepLabel(step, linkComponent)}
							description={step.description}
							classNames={{ label: classes.stepText, description: classes.stepText }}
							leftSection={
								<span {...getStyles("icon")}>
									{step.done ? (
										<IconCircleCheckFilled role="img" aria-label={doneLabel} />
									) : (
										<IconCircleDashed aria-hidden />
									)}
								</span>
							}
							{...getStyles("step")}
						/>
					))}
				</ul>
			</Stack>
		</Panel>
	);
});

OnboardingChecklist.classes = classes;
OnboardingChecklist.displayName = "mantine-blocks/OnboardingChecklist";
