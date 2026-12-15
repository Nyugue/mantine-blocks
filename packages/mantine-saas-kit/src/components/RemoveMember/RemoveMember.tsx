import {
	Alert,
	Button,
	type Factory,
	factory,
	Select,
	Stack,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { type DialogStateProps, UserChip, useAsyncAction, useDialogState } from "mantine-blocks";
import { type MouseEvent, type ReactElement, type ReactNode, useState } from "react";
import { DialogFrame } from "../../shared/DialogFrame";
import type { WorkspaceMember } from "../../shared/members";

export type RemoveMemberStylesNames = "body" | "member" | "consequence" | "transfer" | "actions" | "error";

export interface RemoveMemberDetails {
	/** The `id` of the member who receives their work, when `transferTo` lists anyone */
	transferTo?: WorkspaceMember["id"];
}

export interface RemoveMemberProps extends DialogStateProps, StylesApiProps<RemoveMemberFactory> {
	/** The trigger, usually a button, which opens the dialog on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** Who leaves the workspace */
	member: WorkspaceMember;
	/** Who can receive what they own, such as reports and API keys. While it lists anyone but `member`, one has to be picked. */
	transferTo?: WorkspaceMember[];
	/** Removes the member. It may be async: the dialog stays open and pending, and shows the error if it throws. */
	onRemove: (details: RemoveMemberDetails) => unknown;
	/** Disables the trigger and shows why */
	disabledReason?: ReactNode;
	/** @default "Remove member" */
	title?: ReactNode;
	/** What removing does, from their name @default (name) => `${name} loses access straight away.` */
	consequence?: (name: string) => ReactNode;
	/** @default "Transfer their work to" */
	transferLabel?: string;
	/** @default "Everything they own in the workspace moves to this member." */
	transferDescription?: ReactNode;
	/** @default "Pick a member" */
	transferPlaceholder?: string;
	/** @default "Remove member" */
	confirmLabel?: string;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** Accessible name of the close button @default "Close" */
	closeLabel?: string;
	/** Shown when `onRemove` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type RemoveMemberFactory = Factory<{
	props: RemoveMemberProps;
	stylesNames: RemoveMemberStylesNames;
}>;

const defaultProps = {
	title: "Remove member",
	consequence: (name: string) => `${name} loses access straight away.`,
	transferLabel: "Transfer their work to",
	transferDescription: "Everything they own in the workspace moves to this member.",
	transferPlaceholder: "Pick a member",
	confirmLabel: "Remove member",
	cancelLabel: "Cancel",
	closeLabel: "Close",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<RemoveMemberProps>;

const noMembers: WorkspaceMember[] = [];

export const RemoveMember = factory<RemoveMemberFactory>((_props) => {
	"use memo";

	const props = useProps("RemoveMember", defaultProps, _props);
	const {
		children,
		member,
		transferTo = noMembers,
		onRemove,
		disabledReason,
		title,
		consequence,
		transferLabel,
		transferDescription,
		transferPlaceholder,
		confirmLabel,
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

	const getStyles = useStyles<RemoveMemberFactory>({
		name: "RemoveMember",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });
	const [pickedReceiver, setReceiver] = useState<WorkspaceMember["id"] | null>(null);

	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);

	const receivers = transferTo.filter((other) => other.id !== member.id);
	const receiver = receivers.some((other) => other.id === pickedReceiver) ? pickedReceiver : null;
	const details: RemoveMemberDetails = { transferTo: receiver ?? undefined };

	const reset = () => {
		setReceiver(null);
		clearFailure();
	};

	const remove = () =>
		run(async () => {
			await onRemove(details);
			setOpened(false);
		});

	return (
		<DialogFrame
			trigger={children}
			disabledReason={disabledReason}
			opened={opened}
			onChange={setOpened}
			onExitTransitionEnd={reset}
			pending={pending}
			title={title}
			closeLabel={closeLabel}
			cancelLabel={cancelLabel}
			actions={
				<Button color="danger" loading={pending} disabled={receivers.length > 0 && receiver === null} onClick={remove}>
					{confirmLabel}
				</Button>
			}
			getStyles={getStyles}
		>
			<Stack gap="md" {...getStyles("body")}>
				<UserChip user={member.user} withEmail {...getStyles("member")} />

				<Text size="sm" {...getStyles("consequence")}>
					{consequence(member.user.name)}
				</Text>

				{receivers.length > 0 && (
					<Select<WorkspaceMember["id"]>
						data-autofocus
						required
						searchable
						label={transferLabel}
						description={transferDescription}
						placeholder={transferPlaceholder}
						data={receivers.map((other) => ({ value: other.id, label: other.user.name }))}
						value={receiver}
						onChange={setReceiver}
						allowDeselect={false}
						readOnly={pending}
						renderOption={({ option }) => {
							const other = receivers.find((candidate) => candidate.id === option.value);

							return other ? <UserChip user={other.user} withEmail /> : option.label;
						}}
						{...getStyles("transfer")}
					/>
				)}

				{failure && (
					<Alert color="danger" variant="light" {...getStyles("error")}>
						{failure}
					</Alert>
				)}
			</Stack>
		</DialogFrame>
	);
});

RemoveMember.displayName = "mantine-saas-kit/RemoveMember";
