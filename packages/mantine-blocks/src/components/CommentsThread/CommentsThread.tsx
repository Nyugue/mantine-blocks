import {
	ActionIcon,
	Avatar,
	Box,
	type BoxProps,
	Button,
	createMarkupSerializer,
	DEFAULT_MENTION_MARKUP,
	type Factory,
	factory,
	type GetStylesApi,
	Group,
	getMentions,
	Mentions,
	Menu,
	Stack,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { getHotkeyHandler, type HotkeyItem } from "@mantine/hooks";
import { IconDots, IconPencil, IconTrash } from "@tabler/icons-react";
import { type ReactNode, useState } from "react";
import type { DateLike } from "../../core/format";
import { useAsyncAction } from "../../shared/asyncAction";
import { LoadMore } from "../../shared/LoadMore";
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

export type CommentsThreadStylesNames = "root" | "item" | "content" | "header" | "author" | "body" | "mention" | "form";

export interface CommentsThreadProps extends BoxProps, StylesApiProps<CommentsThreadFactory> {
	/** Oldest first */
	comments: ThreadComment[];
	/** Their own comments get the edit and delete actions */
	currentUser?: ThreadUser;
	/** Adds a comment. It may be async: the form stays pending, clears when it's done and shows the error if it throws. */
	onSubmit: (comment: CommentDraft) => unknown;
	/** Saves an edited comment, and may be async like `onSubmit` */
	onEdit?: (id: ThreadComment["id"], comment: CommentDraft) => unknown;
	/** Deletes a comment once confirmed, and may be async */
	onDelete?: (id: ThreadComment["id"]) => unknown;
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
	/** Earlier comments come before these */
	hasMore?: boolean;
	/** Loads the earlier comments from the button at the top of the thread, since a thread is read from its end. It may be async, and shows the error if it throws. */
	onLoadMore?: () => unknown;
	/** @default "Load earlier" */
	loadMoreLabel?: string;
	/** @default "Loading" */
	loadingLabel?: string;
	/** Shown when a callback throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type CommentsThreadFactory = Factory<{
	props: CommentsThreadProps;
	ref: HTMLDivElement;
	stylesNames: CommentsThreadStylesNames;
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
	loadMoreLabel: "Load earlier",
	loadingLabel: "Loading",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<CommentsThreadProps>;

const serializer = createMarkupSerializer(DEFAULT_MENTION_MARKUP);

function CommentBody({ body, getStyles }: { body: string; getStyles: GetStylesApi<CommentsThreadFactory> }) {
	const parts: ReactNode[] = [];
	let end = 0;

	for (const mention of serializer.findAll(body)) {
		parts.push(
			body.slice(end, mention.index),
			<span key={mention.index} {...getStyles("mention")}>
				@{mention.display ?? mention.id}
			</span>,
		);
		end = mention.index + mention.markup.length;
	}

	return (
		<Text size="sm" {...getStyles("body")}>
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
	getStyles: GetStylesApi<CommentsThreadFactory>;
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
	getStyles,
}: CommentFormProps) {
	const [value, setValue] = useState(defaultValue);

	const { pending, failure, run } = useAsyncAction(errorMessage);

	const empty = value.trim() === "";

	const submit = () => {
		if (empty || pending) {
			return;
		}

		run(async () => {
			await onSubmit({ body: value, mentions: [...new Set(getMentions(value).map(({ id }) => id))] });
			setValue("");
		});
	};

	const hotkeys: HotkeyItem[] = [["mod+Enter", submit]];

	if (onCancel) {
		hotkeys.push(["Escape", onCancel]);
	}

	return (
		<Stack gap="xs" {...getStyles("form")}>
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
					<Button disabled={pending} onClick={onCancel}>
						{cancelLabel}
					</Button>
				)}
				<Button variant="filled" loading={pending} disabled={empty} onClick={submit}>
					{submitLabel}
				</Button>
			</Group>
		</Stack>
	);
}

export const CommentsThread = factory<CommentsThreadFactory>((_props) => {
	"use memo";

	const props = useProps("CommentsThread", defaultProps, _props);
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
		hasMore,
		onLoadMore,
		loadMoreLabel,
		loadingLabel,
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

	const getStyles = useStyles<CommentsThreadFactory>({
		name: "CommentsThread",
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

	const [editingId, setEditingId] = useState<ThreadComment["id"] | null>(null);
	const [deletingId, setDeletingId] = useState<ThreadComment["id"] | null>(null);

	const form = { cancelLabel, errorMessage, mentionSearch, getStyles };

	return (
		<Stack gap="md" {...getStyles("root")} {...others}>
			{hasMore && (
				<LoadMore
					hasMore
					manual
					itemCount={comments.length}
					onLoadMore={onLoadMore}
					loadMoreLabel={loadMoreLabel}
					loadingLabel={loadingLabel}
					errorMessage={errorMessage}
				/>
			)}

			{comments.map((comment) => {
				const own = currentUser !== undefined && comment.author.id === currentUser.id;
				const editing = onEdit !== undefined && comment.id === editingId;

				const body = () => {
					if (editing) {
						return (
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
						);
					}

					if (renderComment) {
						return renderComment(comment, { own });
					}

					return <CommentBody body={comment.body} getStyles={getStyles} />;
				};

				return (
					<Group key={comment.id} align="flex-start" gap="sm" wrap="nowrap" {...getStyles("item")}>
						<Avatar
							src={comment.author.avatarUrl}
							name={comment.author.name}
							color={comment.author.color ?? "initials"}
							size="sm"
						/>

						<Box miw={0} flex={1} {...getStyles("content")}>
							<Group gap="xs" justify="space-between" wrap="nowrap" {...getStyles("header")}>
								<Text size="sm" c="dimmed" component="div" className={classes.byline}>
									<Text span inherit c="var(--mantine-color-text)" fw={500} truncate {...getStyles("author")}>
										{comment.author.name}
									</Text>
									<span className={classes.time}>
										&nbsp;· <RelativeTime value={comment.createdAt} />
										{comment.editedAt && <> · {editedLabel}</>}
									</span>
								</Text>

								{own && !editing && (onEdit || onDelete) && (
									<Menu position="bottom-end">
										<Menu.Target>
											<ActionIcon size="sm" aria-label={actionsLabel}>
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

							{body()}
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
						if (deletingId !== null) {
							await onDelete(deletingId);
						}
					}}
				/>
			)}
		</Stack>
	);
});

CommentsThread.classes = classes;
CommentsThread.displayName = "mantine-blocks/CommentsThread";
