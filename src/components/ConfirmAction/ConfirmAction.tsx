import {
	Alert,
	Button,
	Code,
	type Factory,
	factory,
	Group,
	Modal,
	Popover,
	Stack,
	Text,
	Textarea,
	TextInput,
	useProps,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { cloneElement, type MouseEvent, type ReactElement, type ReactNode, useState, useTransition } from "react";
import type { Tone } from "../../theme/createTheme";
import { PermissionGate } from "../PermissionGate/PermissionGate";

export interface ConfirmActionProps {
	/** The trigger, usually a button, which opens the confirmation on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** Title and confirm button, such as "Delete issues" */
	label: string;
	/** Replaces the label in the title */
	title?: ReactNode;
	/** Replaces the label on the confirm button */
	confirmLabel?: ReactNode;
	/** What confirming does */
	consequence?: ReactNode;
	/** Keeps the confirm button disabled until the user types this phrase */
	phrase?: string;
	/** Asks for a reason, which `onConfirm` receives */
	reason?: "optional" | "required";
	/** Colour of the confirm button */
	tone?: Tone;
	/** @default "modal" */
	variant?: "modal" | "popover";
	/** Opens the confirmation without a trigger, from a menu for example */
	opened?: boolean;
	onClose?: () => void;
	/** Disables the trigger and shows why */
	disabledReason?: ReactNode;
	/** Runs on confirm. The confirmation stays open while it runs and shows the error if it throws. */
	onConfirm: (details: { reason?: string }) => void | Promise<void>;
	/** @default "Cancel" */
	cancelLabel?: ReactNode;
	/** @default "Reason" */
	reasonLabel?: ReactNode;
	/** Label of the phrase field @default (phrase) => <>Type <Code>{phrase}</Code> to confirm</> */
	phraseLabel?: (phrase: string) => ReactNode;
	/** Shown when `onConfirm` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type ConfirmActionFactory = Factory<{
	props: ConfirmActionProps;
}>;

async function attempt(run: () => unknown) {
	try {
		await run();
		return { ok: true } as const;
	} catch (error) {
		return { ok: false, error } as const;
	}
}

const defaultProps = {
	variant: "modal",
	cancelLabel: "Cancel",
	reasonLabel: "Reason",
	phraseLabel: (phrase: string) => (
		<>
			Type <Code>{phrase}</Code> to confirm
		</>
	),
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<ConfirmActionProps>;

export const ConfirmAction = factory<ConfirmActionFactory>((_props) => {
	"use memo";

	const {
		children,
		label,
		title,
		confirmLabel,
		consequence,
		phrase,
		reason,
		tone,
		variant,
		opened: openedProp,
		onClose,
		disabledReason,
		onConfirm,
		cancelLabel,
		reasonLabel,
		phraseLabel,
		errorMessage,
	} = useProps("ConfirmAction", defaultProps, _props);

	const [opened, setOpened] = useUncontrolled({
		value: openedProp,
		finalValue: false,
		onChange: (next) => !next && onClose?.(),
	});

	const [pending, startTransition] = useTransition();

	const [typed, setTyped] = useState("");
	const [reasonText, setReasonText] = useState("");
	const [failure, setFailure] = useState<ReactNode>(null);

	if (disabledReason)
		return children ? <PermissionGate disabledReason={disabledReason}>{children}</PermissionGate> : null;

	const blocked = (phrase !== undefined && typed !== phrase) || (reason === "required" && reasonText.trim() === "");
	const compact = variant === "popover";

	const close = () => {
		if (!pending) setOpened(false);
	};

	const reset = () => {
		setTyped("");
		setReasonText("");
		setFailure(null);
	};

	const confirm = () =>
		startTransition(async () => {
			setFailure(null);

			const result = await attempt(() => onConfirm({ reason: reason ? reasonText.trim() : undefined }));

			if (result.ok) setOpened(false);
			else setFailure(result.error instanceof Error ? result.error.message : errorMessage);
		});

	const trigger =
		children &&
		cloneElement(children, {
			onClick: (event: MouseEvent) => {
				children.props.onClick?.(event);
				setOpened(true);
			},
		});

	const content = (
		<Stack gap={compact ? "sm" : "md"}>
			{consequence && <Text size="sm">{consequence}</Text>}
			{phrase !== undefined && (
				<TextInput
					label={phraseLabel(phrase)}
					value={typed}
					autoComplete="off"
					spellCheck={false}
					onChange={(event) => setTyped(event.currentTarget.value)}
				/>
			)}
			{reason && (
				<Textarea
					label={reasonLabel}
					required={reason === "required"}
					autosize
					minRows={2}
					value={reasonText}
					onChange={(event) => setReasonText(event.currentTarget.value)}
				/>
			)}
			{failure && (
				<Alert color="danger" variant="light">
					{failure}
				</Alert>
			)}
			<Group justify="flex-end" gap="sm">
				<Button variant="default" size={compact ? "xs" : undefined} onClick={close} disabled={pending}>
					{cancelLabel}
				</Button>
				<Button color={tone} size={compact ? "xs" : undefined} loading={pending} disabled={blocked} onClick={confirm}>
					{confirmLabel ?? label}
				</Button>
			</Group>
		</Stack>
	);

	if (compact) {
		return (
			<Popover
				opened={opened}
				onChange={(next) => !next && close()}
				onExitTransitionEnd={reset}
				trapFocus
				withArrow
				shadow="md"
				width={300}
			>
				<Popover.Target>{trigger}</Popover.Target>
				<Popover.Dropdown>
					<Stack gap="sm">
						<Text fw={600} size="sm">
							{title ?? label}
						</Text>
						{content}
					</Stack>
				</Popover.Dropdown>
			</Popover>
		);
	}

	return (
		<>
			{trigger}
			<Modal
				opened={opened}
				onClose={close}
				onExitTransitionEnd={reset}
				centered
				closeOnClickOutside={!pending}
				closeOnEscape={!pending}
				title={title ?? label}
			>
				{content}
			</Modal>
		</>
	);
});

ConfirmAction.displayName = "mantine-blocks/ConfirmAction";
