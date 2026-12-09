import {
	ActionIcon,
	Avatar,
	Box,
	Button,
	createMarkupSerializer,
	DEFAULT_MENTION_MARKUP,
	type Factory,
	factory,
	Group,
	getMentions,
	Mentions,
	Menu,
	Stack,
	Text,
	useProps,
} from "@mantine/core";
import { getHotkeyHandler, type HotkeyItem } from "@mantine/hooks";
import { IconDots, IconPencil, IconTrash } from "@tabler/icons-react";
import { type ReactNode, useState } from "react";
import type { DateLike } from "../../core/format";
import { useAsyncAction } from "../../shared/asyncAction";
import { ConfirmAction } from "../ConfirmAction/ConfirmAction";
import { RelativeTime } from "../RelativeTime/RelativeTime";
import { UserChip, type UserChipUser } from "../UserChip/UserChip";
import classes from "./CommentsThread.module.css";

export interface ThreadUser extends UserChipUser {
	id: string;
}

export interface ThreadComment {
	id: string | number;
	author: ThreadUser;
	/** Text with mentions written as `@[Name](id)` */
	body: string;
	createdAt: DateLike;
	editedAt?: DateLike;
}

export interface CommentDraft {
	/** Text with mentions written as `@[Name](id)` */
	body: string;
	/** Ids of the people it mentions, such as to notify them */
	mentions: string[];
}

export interface CommentsThreadProps {
	/** Oldest first */
	comments: ThreadComment[];
	/** Their own comments get the edit and delete actions */
	currentUser?: ThreadUser;
	/** Adds a comment. It may be async: the form stays pending, clears when it's done and shows the error if it throws. */
	onSubmit: (comment: CommentDraft) => void | Promise<void>;
	/** Saves an edited comment, and may be async like `onSubmit` */
	onEdit?: (id: ThreadComment["id"], comment: CommentDraft) => void | Promise<void>;
	/** Deletes a comment once confirmed, and may be async */
	onDelete?: (id: ThreadComment["id"]) => void | Promise<void>;
	/** Finds people to mention after `@`, usually through your API */
	mentionSearch?: (query: string) => ThreadUser[] | Promise<ThreadUser[]>;
	/** Draws a comment's body under its author and time, such as with attachments or your own markup */
	renderComment?: (comment: ThreadComment, state: { own: boolean }) => ReactNode;
	/** Placeholder and accessible name of the new comment @default "Leave a comment" */
	placeholder?: string;
	/** @default "Comment" */
	submitLabel?: string;
	/** @default "Save" */
	saveLabel?: string;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** @default "Edit comment" */
	editLabel?: string;
	/** Menu item, then title of the confirmation @default "Delete comment" */
	deleteLabel?: string;
	/** Accessible name of the menu on the user's own comments @default "Comment actions" */
	actionsLabel?: string;
	/** After the time of an edited comment @default "edited" */
	editedLabel?: string;
	/** Shown when a callback throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type CommentsThreadFactory = Factory<{
	props: CommentsThreadProps;
}>;

const defaultProps = {
	placeholder: "Leave a comment",
	submitLabel: "Comment",
	saveLabel: "Save",
	cancelLabel: "Cancel",
	editLabel: "Edit comment",
	deleteLabel: "Delete comment",
	actionsLabel: "Comment actions",
	editedLabel: "edited",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<CommentsThreadProps>;

const serializer = createMarkupSerializer(DEFAULT_MENTION_MARKUP);

function CommentBody({ body }: { body: string }) {
	const parts: ReactNode[] = [];
	let end = 0;

	for (const mention of serializer.findAll(body)) {
		parts.push(
			body.slice(end, mention.index),
			<span key={mention.index} className={classes.mention}>
				@{mention.display ?? mention.id}
			</span>,
		);
		end = mention.index + mention.markup.length;
	}

	return (
		<Text size="sm" className={classes.body}>
			{parts}
			{body.slice(end)}
		</Text>
	);
}

interface CommentFormProps {
	defaultValue?: string;
	placeholder?: string;
	submitLabel: string;
	cancelLabel: string;
	errorMessage: ReactNode;
	mentionSearch: CommentsThreadProps["mentionSearch"];
	onSubmit: (comment: CommentDraft) => unknown;
	onCancel?: () => void;
}

function CommentForm({
	defaultValue = "",
	placeholder,
	submitLabel,
	cancelLabel,
	errorMessage,
	mentionSearch,
	onSubmit,
	onCancel,
}: CommentFormProps) {
	const [value, setValue] = useState(defaultValue);
	const { pending, failure, run } = useAsyncAction(errorMessage);

	const empty = value.trim() === "";

	const submit = () => {
		if (empty || pending) return;

		run(async () => {
			await onSubmit({ body: value, mentions: [...new Set(getMentions(value).map(({ id }) => id))] });
			setValue("");
		});
	};

	const hotkeys: HotkeyItem[] = [["mod+Enter", submit]];
	if (onCancel) hotkeys.push(["Escape", onCancel]);

	return (
		<Stack gap="xs">
			<Mentions
				value={value}
				onChange={(change) => setValue(change.value)}
				onKeyDown={getHotkeyHandler(hotkeys)}
				placeholder={placeholder}
				aria-label={placeholder}
				autoFocus={onCancel !== undefined}
				readOnly={pending}
				minRows={2}
				maxRows={12}
			>
				{mentionSearch && (
					<Mentions.Mention
						trigger="@"
						withTrigger
						appendSpaceOnAdd
						data={async (query) =>
							(await mentionSearch(query)).map((user) => ({ id: user.id, display: user.name, user }))
						}
						renderSuggestion={({ item }) => <UserChip user={item.user} />}
					/>
				)}
			</Mentions>

			{failure && (
				<Text size="xs" c="danger" role="alert">
					{failure}
				</Text>
			)}

			<Group gap="xs" justify="flex-end">
				{onCancel && (
					<Button variant="default" size="xs" disabled={pending} onClick={onCancel}>
						{cancelLabel}
					</Button>
				)}
				<Button size="xs" loading={pending} disabled={empty} onClick={submit}>
					{submitLabel}
				</Button>
			</Group>
		</Stack>
	);
}

export const CommentsThread = factory<CommentsThreadFactory>((_props) => {
	"use memo";

	const {
		comments,
		currentUser,
		onSubmit,
		onEdit,
		onDelete,
		mentionSearch,
		renderComment,
		placeholder,
		submitLabel,
		saveLabel,
		cancelLabel,
		editLabel,
		deleteLabel,
		actionsLabel,
		editedLabel,
		errorMessage,
	} = useProps("CommentsThread", defaultProps, _props);

	const [editingId, setEditingId] = useState<ThreadComment["id"] | null>(null);
	const [deletingId, setDeletingId] = useState<ThreadComment["id"] | null>(null);

	const form = { cancelLabel, errorMessage, mentionSearch };

	return (
		<Stack gap="md">
			{comments.map((comment) => {
				const own = currentUser !== undefined && comment.author.id === currentUser.id;
				const editing = onEdit !== undefined && comment.id === editingId;

				return (
					<Group key={comment.id} align="flex-start" gap="sm" wrap="nowrap">
						<Avatar
							src={comment.author.avatarUrl}
							name={comment.author.name}
							color={comment.author.color ?? "initials"}
							size="sm"
						/>

						<Box miw={0} flex={1}>
							<Group gap="xs" justify="space-between" wrap="nowrap">
								<Text size="sm" c="dimmed" truncate>
									<Text span inherit c="var(--mantine-color-text)" fw={500}>
										{comment.author.name}
									</Text>{" "}
									· <RelativeTime value={comment.createdAt} />
									{comment.editedAt && <> · {editedLabel}</>}
								</Text>

								{own && !editing && (onEdit || onDelete) && (
									<Menu position="bottom-end">
										<Menu.Target>
											<ActionIcon variant="subtle" color="neutral" size="sm" aria-label={actionsLabel}>
												<IconDots size="1em" aria-hidden />
											</ActionIcon>
										</Menu.Target>
										<Menu.Dropdown>
											{onEdit && (
												<Menu.Item
													leftSection={<IconPencil size="1em" aria-hidden />}
													onClick={() => setEditingId(comment.id)}
												>
													{editLabel}
												</Menu.Item>
											)}
											{onDelete && (
												<Menu.Item
													color="danger"
													leftSection={<IconTrash size="1em" aria-hidden />}
													onClick={() => setDeletingId(comment.id)}
												>
													{deleteLabel}
												</Menu.Item>
											)}
										</Menu.Dropdown>
									</Menu>
								)}
							</Group>

							{editing ? (
								<Box mt="xs">
									<CommentForm
										{...form}
										defaultValue={comment.body}
										placeholder={placeholder}
										submitLabel={saveLabel}
										onSubmit={async (draft) => {
											await onEdit(comment.id, draft);
											setEditingId(null);
										}}
										onCancel={() => setEditingId(null)}
									/>
								</Box>
							) : renderComment ? (
								renderComment(comment, { own })
							) : (
								<CommentBody body={comment.body} />
							)}
						</Box>
					</Group>
				);
			})}

			<CommentForm {...form} placeholder={placeholder} submitLabel={submitLabel} onSubmit={onSubmit} />

			{onDelete && (
				<ConfirmAction
					opened={deletingId !== null}
					onClose={() => setDeletingId(null)}
					label={deleteLabel}
					tone="danger"
					cancelLabel={cancelLabel}
					errorMessage={errorMessage}
					onConfirm={async () => {
						if (deletingId !== null) await onDelete(deletingId);
					}}
				/>
			)}
		</Stack>
	);
});

CommentsThread.displayName = "mantine-blocks/CommentsThread";
