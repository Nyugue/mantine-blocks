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

export type CancelSubscriptionFlowStylesNames = "body" | "reasons" | "comment" | "offer" | "consequence" | "actions";

export interface CancellationReason {
	value: string;
	label: string;
}

export interface CancellationDetails {
	reason: string;
	comment: string;
}

export interface CancelSubscriptionFlowProps extends DialogStateProps, StylesApiProps<CancelSubscriptionFlowFactory> {
	/** The trigger, usually a button, which opens the dialog on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** Why the customer leaves, one to pick */
	reasons: CancellationReason[];
	/** Asks for a comment under the reasons @default true */
	withComment?: boolean;
	/** A step between the reason and the confirmation, such as a discount or a pause, from the reason given. `close` closes the dialog, such as once the offer is taken. `null` skips the step. */
	offer?: (details: CancellationDetails & { close: () => void }) => ReactNode;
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
	/** Shown when `onCancel` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type CancelSubscriptionFlowFactory = Factory<{
	props: CancelSubscriptionFlowProps;
	stylesNames: CancelSubscriptionFlowStylesNames;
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
} satisfies Partial<CancelSubscriptionFlowProps>;

export const CancelSubscriptionFlow = factory<CancelSubscriptionFlowFactory>((_props) => {
	"use memo";

	const props = useProps("CancelSubscriptionFlow", defaultProps, _props);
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

	const getStyles = useStyles<CancelSubscriptionFlowFactory>({
		name: "CancelSubscriptionFlow",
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

	const open = () => {
		setStep("reason");
		setReason(null);
		setComment("");
		clearFailure();
		setOpened(true);
	};

	const close = () => {
		if (!pending) setOpened(false);
	};

	const details = { reason: reason ?? "", comment: comment.trim() };
	const offered = reason !== null && offer ? offer({ ...details, close: () => setOpened(false) }) : null;
	const hasOffer = offered != null;

	const confirm = () =>
		run(async () => {
			await onCancel(details);
			setOpened(false);
		});

	if (disabledReason)
		return children ? <PermissionGate disabledReason={disabledReason}>{children}</PermissionGate> : null;

	return (
		<>
			{withTrigger(children, open)}
			<Modal.Root opened={opened} onClose={close} closeOnClickOutside={false}>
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

							{step === "offer" && <div {...getStyles("offer")}>{offered}</div>}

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
								<Alert color="danger" variant="light">
									{failure}
								</Alert>
							)}
						</Stack>
					</Modal.Body>
					<Modal.Footer>
						<Group justify="space-between" gap="sm" flex={1} {...getStyles("actions")}>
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
										setStep(step === "confirm" && hasOffer ? "offer" : "reason");
									}}
								>
									{backLabel}
								</Button>
							)}
							{step === "confirm" ? (
								<Button color="danger" loading={pending} onClick={confirm}>
									{confirmLabel}
								</Button>
							) : (
								<Button
									disabled={reason === null}
									onClick={() => setStep(step === "reason" && hasOffer ? "offer" : "confirm")}
								>
									{continueLabel}
								</Button>
							)}
						</Group>
					</Modal.Footer>
				</Modal.Content>
			</Modal.Root>
		</>
	);
});

CancelSubscriptionFlow.displayName = "mantine-saas-kit/CancelSubscriptionFlow";
