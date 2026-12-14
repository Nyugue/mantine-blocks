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
import { UserChip, type UserChipUser, useAsyncAction } from "mantine-blocks";
import type { ReactNode } from "react";

export interface InviteWorkspace {
	name: string;
	logoUrl?: string;
}

export type InviteAcceptCardStylesNames =
	| "root"
	| "inner"
	| "header"
	| "logo"
	| "title"
	| "description"
	| "details"
	| "actions";

export interface InviteAcceptCardProps
	extends BoxProps,
		StylesApiProps<InviteAcceptCardFactory>,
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
	/** Shown when a callback throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type InviteAcceptCardFactory = Factory<{
	props: InviteAcceptCardProps;
	ref: HTMLDivElement;
	stylesNames: InviteAcceptCardStylesNames;
}>;

const defaultProps = {
	title: (workspace: string) => `Join ${workspace}`,
	invitedByLabel: "Invited by",
	roleLabel: "Role",
	emailLabel: "Invited as",
	acceptLabel: "Accept the invitation",
	declineLabel: "Decline",
	expiredMessage: "This invitation has expired. Ask for a new one.",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<InviteAcceptCardProps>;

export const InviteAcceptCard = factory<InviteAcceptCardFactory>((_props) => {
	"use memo";

	const props = useProps("InviteAcceptCard", defaultProps, _props);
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

	const getStyles = useStyles<InviteAcceptCardFactory>({
		name: "InviteAcceptCard",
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

	const accept = useAsyncAction(errorMessage);
	const decline = useAsyncAction(errorMessage);
	const failure = accept.failure ?? decline.failure;
	const withDetails = invitedBy !== undefined || memberRole !== undefined || email !== undefined;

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
					<Alert color="danger" variant="light" role="alert">
						{failure}
					</Alert>
				)}

				{expired ? (
					<Alert color="warning" variant="light">
						{expiredMessage}
					</Alert>
				) : (
					<Stack gap="xs" {...getStyles("actions")}>
						<Button
							fullWidth
							loading={accept.pending}
							disabled={decline.pending}
							onClick={() => {
								decline.clearFailure();
								accept.run(onAccept);
							}}
						>
							{acceptLabel}
						</Button>
						{onDecline && (
							<Button
								fullWidth
								variant="default"
								loading={decline.pending}
								disabled={accept.pending}
								onClick={() => {
									accept.clearFailure();
									decline.run(onDecline);
								}}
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

InviteAcceptCard.displayName = "mantine-saas-kit/InviteAcceptCard";
