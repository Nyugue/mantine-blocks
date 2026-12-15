import {
	Alert,
	Button,
	type Factory,
	factory,
	Group,
	Modal,
	Radio,
	Stack,
	type StylesApiProps,
	Text,
	Textarea,
	useProps,
	useStyles,
} from "@mantine/core";
import {
	type DateLike,
	type DialogStateProps,
	formatDate,
	PermissionGate,
	useAsyncAction,
	useDialogState,
	useFormatSettings,
	withTrigger,
} from "mantine-blocks";
import { type MouseEvent, type ReactElement, type ReactNode, useState } from "react";

export type CancelSubscriptionStylesNames =
	| "body"
	| "reasons"
	| "comment"
	| "offer"
	| "consequence"
	| "actions"
	| "error";

export interface CancellationReason {
	value: string;
	label: string;
}

export interface CancellationDetails {
	reason: string;
	comment: string;
}

export interface CancellationOffer {
	/** What the customer gets if they stay, such as a discount or a pause */
	description: ReactNode;
	/** The button that takes the offer */
	acceptLabel: string;
	/** Takes the offer. It may be async: the dialog stays open and pending, shows the error if it throws, and closes once it's done. */
	onAccept: () => unknown;
}

export interface CancelSubscriptionProps extends DialogStateProps, StylesApiProps<CancelSubscriptionFactory> {
	/** The trigger, usually a button, which opens the dialog on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** Why the customer leaves, one they may pick */
	reasons: CancellationReason[];
	/** Asks for a comment under the reasons @default true */
	withComment?: boolean;
	/** A step between the reason and the confirmation, such as a discount or a pause, from the reason given. `null` skips the step. */
	offer?: (details: CancellationDetails) => CancellationOffer | null;
	/** When access ends, which the confirmation says */
	endsAt?: DateLike;
	/** Cancels the subscription. It may be async: the dialog stays open and pending, and shows the error if it throws. */
	onCancel: (details: CancellationDetails) => unknown;
	/** Disables the trigger and shows why */
	disabledReason?: ReactNode;
	/** @default "Cancel your subscription" */
	title?: ReactNode;
	/** @default "Why are you cancelling?" */
	reasonsLabel?: string;
	/** @default "Anything we could have done better?" */
	commentLabel?: string;
	/** What cancelling does, from the formatted end of access @default (date) => date ? `You keep access until ${date}. After that, you won't be charged again.` : "Your access ends now, and you won't be charged again." */
	consequence?: (date: string | undefined) => ReactNode;
	/** @default "Continue" */
	continueLabel?: string;
	/** @default "Back" */
	backLabel?: string;
	/** @default "Keep my subscription" */
	keepLabel?: string;
	/** @default "Cancel subscription" */
	confirmLabel?: string;
	/** Accessible name of the close button @default "Close" */
	closeLabel?: string;
	/** Shown when `onCancel` or the offer's `onAccept` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type CancelSubscriptionFactory = Factory<{
	props: CancelSubscriptionProps;
	stylesNames: CancelSubscriptionStylesNames;
}>;

type Step = "reason" | "offer" | "confirm";

const defaultProps = {
	withComment: true,
	title: "Cancel your subscription",
	reasonsLabel: "Why are you cancelling?",
	commentLabel: "Anything we could have done better?",
	consequence: (date: string | undefined) =>
		date
			? `You keep access until ${date}. After that, you won't be charged again.`
			: "Your access ends now, and you won't be charged again.",
	continueLabel: "Continue",
	backLabel: "Back",
	keepLabel: "Keep my subscription",
	confirmLabel: "Cancel subscription",
	closeLabel: "Close",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<CancelSubscriptionProps>;

export const CancelSubscription = factory<CancelSubscriptionFactory>((_props) => {
	"use memo";

	const props = useProps("CancelSubscription", defaultProps, _props);
	const {
		children,
		reasons,
		withComment,
		offer,
		endsAt,
		onCancel,
		disabledReason,
		title,
		reasonsLabel,
		commentLabel,
		consequence,
		continueLabel,
		backLabel,
		keepLabel,
		confirmLabel,
		closeLabel,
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

	const getStyles = useStyles<CancelSubscriptionFactory>({
		name: "CancelSubscription",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [settings] = useFormatSettings();
	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });
	const [step, setStep] = useState<Step>("reason");
	const [reason, setReason] = useState<string | null>(null);
	const [comment, setComment] = useState("");
	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);

	const reset = () => {
		setStep("reason");
		setReason(null);
		setComment("");
		clearFailure();
	};

	const close = () => {
		if (!pending) setOpened(false);
	};

	const details = { reason: reason ?? "", comment: comment.trim() };
	const offered = reason !== null && offer ? offer(details) : null;

	const closeAfter = (action: () => unknown) =>
		run(async () => {
			await action();
			setOpened(false);
		});

	if (disabledReason)
		return children ? <PermissionGate disabledReason={disabledReason}>{children}</PermissionGate> : null;

	return (
		<>
			{withTrigger(children, () => setOpened(true))}
			<Modal.Root opened={opened} onClose={close} onExitTransitionEnd={reset}>
				<Modal.Overlay />
				<Modal.Content>
					<Modal.Header>
						<Modal.Title>{title}</Modal.Title>
						<Modal.CloseButton aria-label={closeLabel} />
					</Modal.Header>
					<Modal.Body>
						<Stack gap="md" {...getStyles("body")}>
							{step === "reason" && (
								<>
									<Radio.Group label={reasonsLabel} value={reason} onChange={setReason} {...getStyles("reasons")}>
										<Stack gap="xs" mt="xs">
											{reasons.map((candidate) => (
												<Radio key={candidate.value} value={candidate.value} label={candidate.label} />
											))}
										</Stack>
									</Radio.Group>
									{withComment && (
										<Textarea
											label={commentLabel}
											value={comment}
											onChange={(event) => setComment(event.currentTarget.value)}
											autosize
											minRows={2}
											maxRows={6}
											{...getStyles("comment")}
										/>
									)}
								</>
							)}

							{step === "offer" && offered && (
								<Text size="sm" {...getStyles("offer")}>
									{offered.description}
								</Text>
							)}

							{step === "confirm" && (
								<Text size="sm" {...getStyles("consequence")}>
									{consequence(
										endsAt == null
											? undefined
											: formatDate(endsAt, "date", settings.locale, settings.timeZone, settings),
									)}
								</Text>
							)}

							{failure && (
								<Alert color="danger" variant="light" {...getStyles("error")}>
									{failure}
								</Alert>
							)}
						</Stack>
					</Modal.Body>
					<Modal.Footer>
						<Group justify="flex-end" gap="sm" flex={1} {...getStyles("actions")}>
							{step === "reason" ? (
								<Button variant="default" onClick={close}>
									{keepLabel}
								</Button>
							) : (
								<Button
									variant="default"
									disabled={pending}
									onClick={() => {
										clearFailure();
										setStep(step === "confirm" && offered ? "offer" : "reason");
									}}
								>
									{backLabel}
								</Button>
							)}
							{step === "confirm" ? (
								<Button color="danger" loading={pending} onClick={() => closeAfter(() => onCancel(details))}>
									{confirmLabel}
								</Button>
							) : (
								<Button
									variant="default"
									disabled={pending}
									onClick={() => {
										clearFailure();
										setStep(step === "reason" && offered ? "offer" : "confirm");
									}}
								>
									{continueLabel}
								</Button>
							)}
							{step === "offer" && offered && (
								<Button loading={pending} onClick={() => closeAfter(offered.onAccept)}>
									{offered.acceptLabel}
								</Button>
							)}
						</Group>
					</Modal.Footer>
				</Modal.Content>
			</Modal.Root>
		</>
	);
});

CancelSubscription.displayName = "mantine-saas-kit/CancelSubscription";
