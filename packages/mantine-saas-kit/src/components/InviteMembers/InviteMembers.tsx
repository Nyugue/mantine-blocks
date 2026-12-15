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
	type StylesApiProps,
	TagsInput,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import {
	type DialogStateProps,
	formatNumber,
	isEmail,
	PermissionGate,
	useAsyncAction,
	useDialogState,
	useFormatSettings,
	withTrigger,
} from "mantine-blocks";
import { type MouseEvent, type ReactElement, type ReactNode, useState } from "react";
import type { Role } from "../../shared/members";

export type InviteMembersStylesNames = "body" | "seats" | "actions" | "error";

export interface InviteMembersProps extends DialogStateProps, StylesApiProps<InviteMembersFactory> {
	/** The trigger, usually a button, which opens the dialog on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** Accessible name of the close button @default "Close" */
	closeLabel?: string;
	roles: Role[];
	defaultRole: string;
	/** Addresses already in the workspace or invited, which can't be invited again */
	existingEmails?: string[];
	/** Says how many seats the invites leave, and refuses more than the plan has */
	seats?: { used: number; limit: number };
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
	/** @default (left, limit, formattedLeft, formattedLimit) => `You'll have ${formattedLeft} of ${formattedLimit} seats left.` */
	seatsLeftLabel?: (left: number, limit: number, formattedLeft: string, formattedLimit: string) => string;
	/** Shown when the invites exceed the seats left, with how many too many @default (count, formatted) => count === 1 ? "That's 1 seat more than your plan has. Remove some addresses or add seats." : `That's ${formatted} seats more than your plan has. Remove some addresses or add seats.` */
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
	stylesNames: InviteMembersStylesNames;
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
	seatsLeftLabel: (_: number, __: number, formattedLeft: string, formattedLimit: string) =>
		`You'll have ${formattedLeft} of ${formattedLimit} seats left.`,
	overSeatsLabel: (count: number, formatted: string) =>
		count === 1
			? "That's 1 seat more than your plan has. Remove some addresses or add seats."
			: `That's ${formatted} seats more than your plan has. Remove some addresses or add seats.`,
	submitLabel: (count: number, formatted: string) =>
		count === 0 ? "Send invites" : count === 1 ? "Send 1 invite" : `Send ${formatted} invites`,
	cancelLabel: "Cancel",
	closeLabel: "Close",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<InviteMembersProps>;

const noEmails: string[] = [];

const addresses = (values: string[]) => [
	...new Set(
		values
			.flatMap((value) => {
				const bracketed = /<([^<>]*)>/.exec(value);

				return bracketed ? [bracketed[1] ?? ""] : value.split(/\s+/);
			})
			.map((value) => value.trim().toLowerCase())
			.filter(Boolean),
	),
];

export const InviteMembers = factory<InviteMembersFactory>((_props) => {
	"use memo";

	const props = useProps("InviteMembers", defaultProps, _props);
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
		classNames,
		styles,
		unstyled,
		vars,
		attributes,
	} = props;

	const getStyles = useStyles<InviteMembersFactory>({
		name: "InviteMembers",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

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
	const left = seats === undefined ? undefined : seats.limit - seats.used - valid.length;

	const reset = () => {
		setEmails([]);
		setRole(defaultRole);
		clearFailure();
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
							<TagsInput
								data-autofocus
								label={emailsLabel}
								description={emailsDescription}
								placeholder={emails.length === 0 ? emailsPlaceholder : undefined}
								value={emails}
								onChange={(values) => setEmails(addresses(values))}
								splitChars={[",", ";", "\n", "\r", "\t"]}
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
								<Text size="sm" c={left < 0 ? "danger" : "dimmed"} {...getStyles("seats")}>
									{left < 0
										? overSeatsLabel(-left, format(-left))
										: seatsLeftLabel(left, seats.limit, format(left), format(seats.limit))}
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
					</Modal.Footer>
				</Modal.Content>
			</Modal.Root>
		</>
	);
});

InviteMembers.displayName = "mantine-saas-kit/InviteMembers";
