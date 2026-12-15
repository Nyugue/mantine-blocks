import {
	Alert,
	Avatar,
	type BoxProps,
	Button,
	DataList,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Paper,
	Stack,
	type StylesApiProps,
	Text,
	Title,
	useProps,
	useStyles,
} from "@mantine/core";
import { notifications, UserChip, type UserChipUser, useAsyncAction, useNotificationsStore } from "mantine-blocks";
import type { ReactNode } from "react";

export interface InviteWorkspace {
	name: string;
	logoUrl?: string;
}

export type AcceptInviteCardStylesNames =
	| "root"
	| "inner"
	| "header"
	| "logo"
	| "title"
	| "description"
	| "details"
	| "actions"
	| "error"
	| "expired";

export interface AcceptInviteCardProps
	extends BoxProps,
		StylesApiProps<AcceptInviteCardFactory>,
		ElementProps<"div", "title"> {
	/** The workspace the invitation is to */
	workspace: InviteWorkspace;
	/** Who sent the invitation */
	invitedBy?: UserChipUser;
	/** The role the invitation gives, such as "Admin" */
	memberRole?: ReactNode;
	/** The address the invitation went to */
	email?: string;
	/** Joins the workspace. It may be async: the button stays pending and the card shows the error if it throws. */
	onAccept: () => unknown;
	/** Turns the invitation down, which may be async like `onAccept`. Without it, there's no decline button. */
	onDecline?: () => unknown;
	/** Shows that the invitation can no longer be used, in place of the buttons */
	expired?: boolean;
	/** @default (workspace) => `Join ${workspace}` */
	title?: (workspace: string) => ReactNode;
	description?: ReactNode;
	/** @default "Invited by" */
	invitedByLabel?: string;
	/** @default "Role" */
	roleLabel?: string;
	/** @default "Invited as" */
	emailLabel?: string;
	/** @default "Accept the invitation" */
	acceptLabel?: string;
	/** @default "Decline" */
	declineLabel?: string;
	/** @default "This invitation has expired. Ask for a new one." */
	expiredMessage?: ReactNode;
	/** Toast once the invitation is accepted @default (workspace) => `You joined ${workspace}.` */
	successMessage?: (workspace: string) => ReactNode;
	/** Shown when a callback throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type AcceptInviteCardFactory = Factory<{
	props: AcceptInviteCardProps;
	ref: HTMLDivElement;
	stylesNames: AcceptInviteCardStylesNames;
}>;

const defaultProps = {
	title: (workspace: string) => `Join ${workspace}`,
	invitedByLabel: "Invited by",
	roleLabel: "Role",
	emailLabel: "Invited as",
	acceptLabel: "Accept the invitation",
	declineLabel: "Decline",
	expiredMessage: "This invitation has expired. Ask for a new one.",
	successMessage: (workspace: string) => `You joined ${workspace}.`,
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<AcceptInviteCardProps>;

export const AcceptInviteCard = factory<AcceptInviteCardFactory>((_props) => {
	"use memo";

	const props = useProps("AcceptInviteCard", defaultProps, _props);
	const {
		workspace,
		invitedBy,
		memberRole,
		email,
		onAccept,
		onDecline,
		expired,
		title,
		description,
		invitedByLabel,
		roleLabel,
		emailLabel,
		acceptLabel,
		declineLabel,
		expiredMessage,
		successMessage,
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

	const getStyles = useStyles<AcceptInviteCardFactory>({
		name: "AcceptInviteCard",
		classes: {},
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const toasts = useNotificationsStore();
	const { pending, failure, key, run } = useAsyncAction<"accept" | "decline">(errorMessage);
	const accepting = pending && key === "accept";
	const declining = pending && key === "decline";
	const withDetails = invitedBy !== undefined || memberRole !== undefined || email !== undefined;

	const accept = () =>
		run(async () => {
			await onAccept();
			const message = successMessage(workspace.name);

			if (message) {
				notifications.show({ color: "success", message }, toasts);
			}
		}, "accept");

	return (
		<Paper withBorder p="xl" {...getStyles("root")} {...others}>
			<Stack gap="md" {...getStyles("inner")}>
				<Group gap="md" wrap="nowrap" {...getStyles("header")}>
					<Avatar
						size="lg"
						radius="md"
						src={workspace.logoUrl}
						name={workspace.name}
						color="initials"
						{...getStyles("logo")}
					/>
					<div>
						<Title order={1} size="h3" {...getStyles("title")}>
							{title(workspace.name)}
						</Title>
						{description && (
							<Text size="sm" c="dimmed" mt={4} {...getStyles("description")}>
								{description}
							</Text>
						)}
					</div>
				</Group>

				{withDetails && (
					<DataList {...getStyles("details")}>
						{invitedBy && (
							<DataList.Item>
								<DataList.ItemLabel>{invitedByLabel}</DataList.ItemLabel>
								<DataList.ItemValue miw={0}>
									<UserChip user={invitedBy} />
								</DataList.ItemValue>
							</DataList.Item>
						)}
						{memberRole !== undefined && (
							<DataList.Item>
								<DataList.ItemLabel>{roleLabel}</DataList.ItemLabel>
								<DataList.ItemValue miw={0}>{memberRole}</DataList.ItemValue>
							</DataList.Item>
						)}
						{email !== undefined && (
							<DataList.Item>
								<DataList.ItemLabel>{emailLabel}</DataList.ItemLabel>
								<DataList.ItemValue miw={0} style={{ overflowWrap: "anywhere" }}>
									{email}
								</DataList.ItemValue>
							</DataList.Item>
						)}
					</DataList>
				)}

				{failure && (
					<Alert color="danger" variant="light" role="alert" {...getStyles("error")}>
						{failure}
					</Alert>
				)}

				{expired ? (
					<Alert color="warning" variant="light" {...getStyles("expired")}>
						{expiredMessage}
					</Alert>
				) : (
					<Stack gap="xs" {...getStyles("actions")}>
						<Button fullWidth loading={accepting} disabled={declining} onClick={accept}>
							{acceptLabel}
						</Button>
						{onDecline && (
							<Button
								fullWidth
								variant="default"
								loading={declining}
								disabled={accepting}
								onClick={() => run(onDecline, "decline")}
							>
								{declineLabel}
							</Button>
						)}
					</Stack>
				)}
			</Stack>
		</Paper>
	);
});

AcceptInviteCard.displayName = "mantine-saas-kit/AcceptInviteCard";
