import {
	Alert,
	Button,
	type Factory,
	factory,
	Group,
	Modal,
	Pill,
	Select,
	Stack,
	TagsInput,
	Text,
	useProps,
} from "@mantine/core";
import { type MouseEvent, type ReactElement, type ReactNode, useState } from "react";
import { formatNumber } from "../../core/format";
import { useAsyncAction, withTrigger } from "../../shared/asyncAction";
import { type DialogStateProps, useDialogState } from "../../shared/dialogState";
import { isEmail } from "../../shared/email";
import type { MemberRole } from "../../shared/members";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { PermissionGate } from "../PermissionGate/PermissionGate";

export interface InviteMembersProps extends DialogStateProps {
	/** The trigger, usually a button, which opens the dialog on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** Accessible name of the close button @default "Close" */
	closeLabel?: string;
	roles: MemberRole[];
	defaultRole: string;
	/** Addresses already in the workspace or invited, which can't be invited again */
	existingEmails?: string[];
	/** Says how many seats the invites leave, and refuses more than the plan has */
	seats?: { used: number; total: number };
	/** Disables the trigger and shows why */
	disabledReason?: ReactNode;
	/** Sends the invites. It may be async: the dialog stays open and pending, and shows the error if it throws. */
	onSubmit: (invite: { emails: string[]; role: string }) => unknown;
	/** @default "Invite members" */
	title?: ReactNode;
	/** @default "Email addresses" */
	emailsLabel?: string;
	/** @default "Paste a list, or press Enter after each address" */
	emailsDescription?: ReactNode;
	/** @default "name@company.com" */
	emailsPlaceholder?: string;
	/** @default "Role" */
	roleLabel?: string;
	/** @default (emails) => `${emails.join(", ")} ${emails.length === 1 ? "isn't an email address" : "aren't email addresses"}.` */
	invalidEmailsLabel?: (emails: string[]) => string;
	/** @default (emails) => `${emails.join(", ")} ${emails.length === 1 ? "is" : "are"} already in the workspace or invited.` */
	existingEmailsLabel?: (emails: string[]) => string;
	/** @default (left, total, formattedLeft, formattedTotal) => `You'll have ${formattedLeft} of ${formattedTotal} seats left.` */
	seatsLeftLabel?: (left: number, total: number, formattedLeft: string, formattedTotal: string) => string;
	/** Shown when the invites exceed the seats left, with how many too many @default "That's 2 seats more than your plan has. Remove some addresses or add seats." */
	overSeatsLabel?: (count: number, formatted: string) => string;
	/** @default (count, formatted) => count === 0 ? "Send invites" : count === 1 ? "Send 1 invite" : `Send ${formatted} invites` */
	submitLabel?: (count: number, formatted: string) => string;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** Shown when `onSubmit` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type InviteMembersFactory = Factory<{
	props: InviteMembersProps;
}>;

const defaultProps = {
	title: "Invite members",
	emailsLabel: "Email addresses",
	emailsDescription: "Paste a list, or press Enter after each address",
	emailsPlaceholder: "name@company.com",
	roleLabel: "Role",
	invalidEmailsLabel: (emails: string[]) =>
		`${emails.join(", ")} ${emails.length === 1 ? "isn't an email address" : "aren't email addresses"}.`,
	existingEmailsLabel: (emails: string[]) =>
		`${emails.join(", ")} ${emails.length === 1 ? "is" : "are"} already in the workspace or invited.`,
	seatsLeftLabel: (_: number, __: number, formattedLeft: string, formattedTotal: string) =>
		`You'll have ${formattedLeft} of ${formattedTotal} seats left.`,
	overSeatsLabel: (count: number, formatted: string) =>
		`That's ${count === 1 ? "1 seat" : `${formatted} seats`} more than your plan has. Remove some addresses or add seats.`,
	submitLabel: (count: number, formatted: string) =>
		count === 0 ? "Send invites" : count === 1 ? "Send 1 invite" : `Send ${formatted} invites`,
	cancelLabel: "Cancel",
	closeLabel: "Close",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<InviteMembersProps>;

const noEmails: string[] = [];

export const InviteMembers = factory<InviteMembersFactory>((_props) => {
	"use memo";

	const {
		children,
		roles,
		defaultRole,
		existingEmails = noEmails,
		seats,
		onSubmit,
		disabledReason,
		title,
		emailsLabel,
		emailsDescription,
		emailsPlaceholder,
		roleLabel,
		invalidEmailsLabel,
		existingEmailsLabel,
		seatsLeftLabel,
		overSeatsLabel,
		submitLabel,
		cancelLabel,
		closeLabel,
		errorMessage,
		opened: openedProp,
		onOpen,
		onClose,
	} = useProps("InviteMembers", defaultProps, _props);

	const [{ locale }] = useFormatSettings();
	const format = (value: number) => formatNumber(value, { locale });

	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });
	const [emails, setEmails] = useState<string[]>([]);
	const [role, setRole] = useState(defaultRole);
	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);

	const existing = new Set(existingEmails.map((email) => email.toLowerCase()));
	const invalid = emails.filter((email) => !isEmail(email));
	const taken = emails.filter((email) => isEmail(email) && existing.has(email));
	const valid = emails.filter((email) => isEmail(email) && !existing.has(email));
	const left = seats === undefined ? undefined : seats.total - seats.used - valid.length;

	const open = () => {
		setEmails([]);
		setRole(defaultRole);
		clearFailure();
		setOpened(true);
	};

	const close = () => {
		if (!pending) setOpened(false);
	};

	const submit = () =>
		run(async () => {
			await onSubmit({ emails: valid, role });
			setOpened(false);
		});

	if (disabledReason)
		return children ? <PermissionGate disabledReason={disabledReason}>{children}</PermissionGate> : null;

	return (
		<>
			{withTrigger(children, open)}
			<Modal
				opened={opened}
				onClose={close}
				title={title}
				closeOnClickOutside={false}
				closeButtonProps={{ "aria-label": closeLabel }}
			>
				<Stack gap="md">
					<TagsInput
						data-autofocus
						label={emailsLabel}
						description={emailsDescription}
						placeholder={emails.length === 0 ? emailsPlaceholder : undefined}
						value={emails}
						onChange={(values) => setEmails([...new Set(values.map((value) => value.trim().toLowerCase()))])}
						splitChars={[",", " ", ";"]}
						acceptValueOnBlur
						readOnly={pending}
						error={
							(invalid.length > 0 || taken.length > 0) && (
								<>
									{invalid.length > 0 && invalidEmailsLabel(invalid)}
									{invalid.length > 0 && taken.length > 0 && " "}
									{taken.length > 0 && existingEmailsLabel(taken)}
								</>
							)
						}
						renderPill={({ option, onRemove, disabled }) => {
							const problem = !valid.includes(String(option.value));

							return (
								<Pill
									withRemoveButton={!disabled}
									onRemove={onRemove}
									bg={problem ? "var(--mantine-color-danger-light)" : undefined}
									c={problem ? "var(--mantine-color-danger-light-color)" : undefined}
								>
									{option.label}
								</Pill>
							);
						}}
					/>

					<Select
						label={roleLabel}
						data={roles.filter((candidate) => !candidate.disabledReason)}
						value={role}
						onChange={(value) => value && setRole(value)}
						allowDeselect={false}
						readOnly={pending}
					/>

					{seats && left !== undefined && (
						<Text size="sm" c={left < 0 ? "danger" : "dimmed"}>
							{left < 0
								? overSeatsLabel(-left, format(-left))
								: seatsLeftLabel(left, seats.total, format(left), format(seats.total))}
						</Text>
					)}

					{failure && (
						<Alert color="danger" variant="light">
							{failure}
						</Alert>
					)}

					<Group justify="flex-end" gap="sm">
						<Button variant="default" disabled={pending} onClick={close}>
							{cancelLabel}
						</Button>
						<Button
							loading={pending}
							disabled={valid.length === 0 || invalid.length > 0 || taken.length > 0 || (left ?? 0) < 0}
							onClick={submit}
						>
							{submitLabel(valid.length, format(valid.length))}
						</Button>
					</Group>
				</Stack>
			</Modal>
		</>
	);
});

InviteMembers.displayName = "mantine-blocks/InviteMembers";
