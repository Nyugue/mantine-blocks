import {
	ActionIcon,
	Anchor,
	Avatar,
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	EmptyState,
	type Factory,
	factory,
	type GetStylesApi,
	Group,
	Loader,
	Menu,
	Stack,
	type StylesApiProps,
	Tabs,
	Text,
	Tooltip,
	UnstyledButton,
	useProps,
	useStyles,
	VisuallyHidden,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import {
	IconArchive,
	IconBell,
	IconChecks,
	IconCircleCheck,
	IconDots,
	IconInbox,
	IconKey,
	IconMail,
	IconMailOpened,
	IconRobot,
} from "@tabler/icons-react";
import {
	type DateLike,
	InfiniteFeed,
	ListRow,
	RelativeTime,
	SplitView,
	type SplitViewValue,
	type Tone,
	type UserChipUser,
	useAsyncAction,
	useBlocksSettings,
	useUndoable,
} from "mantine-blocks";
import { type ReactNode, useOptimistic, useState } from "react";
import { RowList } from "../../shared/RowList";
import { useFirstSlice } from "../../shared/slice";
import classes from "./NotificationInbox.module.css";

export interface InboxNotification {
	id: string | number;
	/** Who did it, shown as an avatar: a person, a system job or an API key */
	actor?: UserChipUser;
	/** Tints its icon or avatar, such as "danger" for an export that failed */
	tone?: Tone;
	/** What happened, such as "Bruno Silva shared Weekly signups" */
	title: string;
	/** A line under the title, such as the start of a comment */
	body?: ReactNode;
	createdAt: DateLike;
	/** Leaves out the unread dot */
	read?: boolean;
	/** Where opening it goes, through the provider's `linkComponent` */
	href?: string;
}

export type NotificationInboxFilter = "all" | "unread";

export type NotificationInboxStylesNames =
	| "root"
	| "header"
	| "list"
	| "row"
	| "open"
	| "dot"
	| "actions"
	| "error"
	| "empty"
	| "detail"
	| "detailHeader";

export interface NotificationInboxProps
	extends BoxProps,
		StylesApiProps<NotificationInboxFactory>,
		ElementProps<"div"> {
	/** Shown newest first */
	notifications: InboxNotification[];
	/** Runs when one is opened, by a click or Enter, as its `href` is followed or in its place */
	onNotificationClick?: (notification: InboxNotification) => void;
	/** Adds an action that marks one read or unread, and opening an unread one marks it read. It may be async: the dot changes at once, and the row shows the error if it throws. */
	onReadChange?: (notification: InboxNotification, read: boolean) => unknown;
	/** Adds an action that archives one. It may be async: the row stays pending and shows the error if it throws. */
	onArchive?: (notification: InboxNotification) => unknown;
	/** Offers to undo an archive, from the notification that says it's done. It may be async, and shows the error if it throws. */
	onUnarchive?: (notification: InboxNotification) => unknown;
	/** Adds a button that marks every notification read, which may be async */
	onMarkAllRead?: () => unknown;
	/** Opens a notification beside the list, under its title, which links to its `href`, and its actions, and marks it read; in a narrow container it takes the list's place. Return what it's about, such as its record, or nothing to show its `body`. Give the inbox a height, such as `h`, for the two to scroll apart. */
	renderDetails?: (notification: InboxNotification) => ReactNode;
	/** The unread filter's label while some are unread, from their count @default (count) => `${count} unread` */
	unreadCountLabel?: (count: number) => string;
	/** Says an archive is done, beside its Undo button, given `onUnarchive` @default "Notification archived" */
	archivedMessage?: ReactNode;
	/** @default "Undo" */
	undoLabel?: string;
	/** More notifications come after these */
	hasMore?: boolean;
	/** Loads the next ones when the end of the list scrolls into view, or from its button. It may be async. Without it, the inbox draws its notifications 50 at a time as they scroll into view. */
	onLoadMore?: () => unknown;
	/** Which notifications show */
	filter?: NotificationInboxFilter;
	/** @default "all" */
	defaultFilter?: NotificationInboxFilter;
	onFilterChange?: (filter: NotificationInboxFilter) => void;
	/** Frames the list */
	withBorder?: boolean;
	/** Names the filter for screen readers @default "Show" */
	filterLabel?: string;
	/** @default "All" */
	allLabel?: string;
	/** The filter, and the dot of an unread notification to screen readers @default "Unread" */
	unreadLabel?: string;
	/** @default "Mark all as read" */
	markAllReadLabel?: string;
	/** @default "Mark as read" */
	markReadLabel?: string;
	/** @default "Mark as unread" */
	markUnreadLabel?: string;
	/** @default "Archive" */
	archiveLabel?: string;
	/** Names a notification's menu of actions @default (title) => `Actions for ${title}` */
	actionsLabel?: (title: string) => string;
	/** Shown while there are no notifications @default "No notifications yet" */
	emptyTitle?: ReactNode;
	/** @default "What needs your attention lands here." */
	emptyDescription?: ReactNode;
	/** Shown under the unread filter while none is unread @default "You're all caught up" */
	noUnreadTitle?: ReactNode;
	noUnreadDescription?: ReactNode;
	/** Shown when a handler throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type NotificationInboxFactory = Factory<{
	props: NotificationInboxProps;
	ref: HTMLDivElement;
	stylesNames: NotificationInboxStylesNames;
}>;

const defaultProps = {
	defaultFilter: "all",
	withBorder: false,
	filterLabel: "Show",
	allLabel: "All",
	unreadLabel: "Unread",
	markAllReadLabel: "Mark all as read",
	markReadLabel: "Mark as read",
	markUnreadLabel: "Mark as unread",
	archiveLabel: "Archive",
	actionsLabel: (title: string) => `Actions for ${title}`,
	emptyTitle: "No notifications yet",
	emptyDescription: "What needs your attention lands here.",
	noUnreadTitle: "You're all caught up",
	unreadCountLabel: (count: number) => `${count} unread`,
	archivedMessage: "Notification archived",
	undoLabel: "Undo",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<NotificationInboxProps>;

const actorIcons = { system: IconRobot, api_key: IconKey };

function ActorAvatar({ actor, tone }: { actor: UserChipUser | undefined; tone: Tone | undefined }) {
	if (actor === undefined) {
		return (
			<Avatar size="sm" color={tone ?? "neutral"} aria-hidden>
				<IconBell size="1.1em" />
			</Avatar>
		);
	}

	if (actor.type === "system" || actor.type === "api_key") {
		const Icon = actorIcons[actor.type];

		return (
			<Avatar size="sm" radius="sm" color={tone ?? "neutral"} role="img" aria-label={actor.name}>
				<Icon size="1.1em" aria-hidden />
			</Avatar>
		);
	}

	return (
		<Avatar
			size="sm"
			src={actor.avatarUrl}
			name={actor.name}
			color={tone ?? actor.color ?? "initials"}
			role="img"
			aria-label={actor.name}
		/>
	);
}

const time = (notification: InboxNotification) => new Date(notification.createdAt).getTime();

type RowLabels = Pick<
	Required<NotificationInboxProps>,
	"unreadLabel" | "markReadLabel" | "markUnreadLabel" | "archiveLabel" | "actionsLabel" | "errorMessage"
>;

interface NotificationRowProps extends RowLabels {
	notification: InboxNotification;
	/** Opened by the `SplitView` around it, which leaves its actions to the context menu and the details */
	selectable: boolean;
	markingAll: boolean;
	onNotificationClick: NotificationInboxProps["onNotificationClick"];
	onReadChange: NotificationInboxProps["onReadChange"];
	onArchive: NotificationInboxProps["onArchive"];
	getStyles: GetStylesApi<NotificationInboxFactory>;
}

function NotificationRow({
	notification,
	selectable,
	markingAll,
	onNotificationClick,
	onReadChange,
	onArchive,
	unreadLabel,
	markReadLabel,
	markUnreadLabel,
	archiveLabel,
	actionsLabel,
	errorMessage,
	getStyles,
}: NotificationRowProps) {
	const [optimisticRead, setOptimisticRead] = useOptimistic(Boolean(notification.read));

	const { linkComponent: Link } = useBlocksSettings();
	const { pending, failure, run } = useAsyncAction(errorMessage);

	const read = optimisticRead || markingAll;
	const opens = notification.href !== undefined || onNotificationClick !== undefined;

	const changeRead = (next: boolean) => {
		if (!onReadChange || pending) {
			return;
		}

		run(async () => {
			setOptimisticRead(next);
			await onReadChange(notification, next);
		});
	};

	const archive = () => {
		if (onArchive && !pending) {
			run(() => onArchive(notification));
		}
	};

	const open = () => {
		if (!read) {
			changeRead(true);
		}

		onNotificationClick?.(notification);
	};

	const items = (
		<>
			{onReadChange && (
				<Menu.Item
					leftSection={read ? <IconMail size="1em" aria-hidden /> : <IconMailOpened size="1em" aria-hidden />}
					disabled={pending}
					onClick={() => changeRead(!read)}
				>
					{read ? markUnreadLabel : markReadLabel}
				</Menu.Item>
			)}
			{onArchive && (
				<Menu.Item leftSection={<IconArchive size="1em" aria-hidden />} disabled={pending} onClick={archive}>
					{archiveLabel}
				</Menu.Item>
			)}
		</>
	);

	const content = (
		<ListRow
			label={
				<>
					{!read && (
						<span {...getStyles("dot")}>
							<VisuallyHidden>{unreadLabel}</VisuallyHidden>
						</span>
					)}
					{notification.title}
				</>
			}
			description={notification.body}
			leftSection={<ActorAvatar actor={notification.actor} tone={notification.tone} />}
			rightSection={<RelativeTime value={notification.createdAt} unitDisplay="narrow" size="xs" c="dimmed" />}
			classNames={{ root: classes.content, body: classes.body, label: classes.title }}
		/>
	);

	const row = (
		<Box
			role={selectable ? undefined : "listitem"}
			aria-busy={pending || undefined}
			mod={{ unread: !read, opens: opens && !selectable }}
			{...getStyles("row")}
		>
			{opens && !selectable ? (
				<UnstyledButton
					component={notification.href === undefined ? "button" : "a"}
					renderRoot={
						notification.href === undefined ? undefined : (root) => <Link {...root} href={notification.href} />
					}
					onClick={open}
					{...getStyles("open")}
				>
					{content}
				</UnstyledButton>
			) : (
				<div {...getStyles("open")}>{content}</div>
			)}

			{!selectable && (onReadChange || onArchive) && (
				<div {...getStyles("actions")}>
					<Menu position="bottom-end">
						<Menu.Target>
							<ActionIcon aria-label={actionsLabel(notification.title)}>
								{pending ? <Loader size="xs" color="neutral" /> : <IconDots size="1.1em" aria-hidden />}
							</ActionIcon>
						</Menu.Target>
						<Menu.Dropdown>{items}</Menu.Dropdown>
					</Menu>
				</div>
			)}

			{failure && (
				<Text size="xs" c="danger" role="alert" {...getStyles("error")}>
					{failure}
				</Text>
			)}
		</Box>
	);

	if (!onReadChange && !onArchive) {
		return row;
	}

	return (
		<Menu position="bottom-start">
			<Menu.ContextMenu>{row}</Menu.ContextMenu>
			<Menu.Dropdown>{items}</Menu.Dropdown>
		</Menu>
	);
}

interface NotificationDetailProps
	extends Pick<RowLabels, "markReadLabel" | "markUnreadLabel" | "archiveLabel" | "errorMessage"> {
	notification: InboxNotification;
	renderDetails: (notification: InboxNotification) => ReactNode;
	onReadChange: NotificationInboxProps["onReadChange"];
	onArchive: NotificationInboxProps["onArchive"];
	onArchived: () => void;
	getStyles: GetStylesApi<NotificationInboxFactory>;
}

function NotificationDetail({
	notification,
	renderDetails,
	onReadChange,
	onArchive,
	onArchived,
	markReadLabel,
	markUnreadLabel,
	archiveLabel,
	errorMessage,
	getStyles,
}: NotificationDetailProps) {
	const { pending, failure, run } = useAsyncAction(errorMessage);
	const { linkComponent: Link } = useBlocksSettings();

	const read = Boolean(notification.read);
	const readLabel = read ? markUnreadLabel : markReadLabel;
	const details = renderDetails(notification);

	const archive = (act: NonNullable<NotificationInboxProps["onArchive"]>) =>
		run(async () => {
			await act(notification);
			onArchived();
		});

	return (
		<Stack gap={0} {...getStyles("detail")}>
			<Group justify="space-between" gap="sm" wrap="nowrap" {...getStyles("detailHeader")}>
				<Group gap="xs" wrap="nowrap" miw={0}>
					{notification.href === undefined ? (
						<Text size="sm" fw={500} truncate>
							{notification.title}
						</Text>
					) : (
						<Anchor
							size="sm"
							fw={500}
							c="var(--mantine-color-text)"
							truncate
							renderRoot={(root) => <Link {...root} href={notification.href} />}
						>
							{notification.title}
						</Anchor>
					)}
					<RelativeTime value={notification.createdAt} size="xs" c="dimmed" style={{ flex: "none" }} />
				</Group>
				<Group gap={4} wrap="nowrap">
					{onReadChange && (
						<Tooltip label={readLabel}>
							<ActionIcon
								aria-label={readLabel}
								disabled={pending}
								onClick={() => run(() => onReadChange(notification, !read))}
							>
								{read ? <IconMail size="1rem" aria-hidden /> : <IconMailOpened size="1rem" aria-hidden />}
							</ActionIcon>
						</Tooltip>
					)}
					{onArchive && (
						<Tooltip label={archiveLabel}>
							<ActionIcon aria-label={archiveLabel} disabled={pending} onClick={() => archive(onArchive)}>
								<IconArchive size="1rem" aria-hidden />
							</ActionIcon>
						</Tooltip>
					)}
				</Group>
			</Group>

			<Stack gap="md" p="md">
				{failure && (
					<Text size="sm" c="danger" role="alert">
						{failure}
					</Text>
				)}

				{details ?? (notification.body && <Text size="sm">{notification.body}</Text>)}
			</Stack>
		</Stack>
	);
}

export const NotificationInbox = factory<NotificationInboxFactory>((_props) => {
	"use memo";

	const props = useProps("NotificationInbox", defaultProps, _props);
	const {
		notifications,
		onNotificationClick,
		onReadChange,
		onArchive,
		onUnarchive,
		onMarkAllRead,
		renderDetails,
		unreadCountLabel,
		archivedMessage,
		undoLabel,
		hasMore,
		onLoadMore,
		filter,
		defaultFilter,
		onFilterChange,
		withBorder,
		filterLabel,
		allLabel,
		unreadLabel,
		markAllReadLabel,
		markReadLabel,
		markUnreadLabel,
		archiveLabel,
		actionsLabel,
		emptyTitle,
		emptyDescription,
		noUnreadTitle,
		noUnreadDescription,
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

	const getStyles = useStyles<NotificationInboxFactory>({
		name: "NotificationInbox",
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

	const [shown, setShown] = useUncontrolled<NotificationInboxFilter>({
		value: filter,
		defaultValue: defaultFilter,
		finalValue: "all",
		onChange: onFilterChange,
	});
	const [openedId, setOpenedId] = useState<SplitViewValue>(null);

	const readAll = useAsyncAction(errorMessage);
	const reading = useAsyncAction(errorMessage);
	const undoable = useUndoable({ undoLabel, errorMessage });

	const newest = notifications.toSorted((first, second) => time(second) - time(first));
	const visible =
		shown === "unread" ? newest.filter((notification) => !notification.read || notification.id === openedId) : newest;
	const firstSlice = useFirstSlice(visible);
	const page = onLoadMore ? { items: visible, hasMore, onLoadMore } : firstSlice;
	const unreadCount = notifications.filter((notification) => !notification.read).length;
	const hasUnread = unreadCount > 0;

	const archive =
		onArchive &&
		((notification: InboxNotification) =>
			undoable({
				label: archiveLabel,
				doneMessage: archivedMessage,
				run: () => onArchive(notification),
				undo: onUnarchive && (() => onUnarchive(notification)),
			}).run?.());

	const open = (id: SplitViewValue) => {
		const notification = visible.find((candidate) => candidate.id === id);

		setOpenedId(id);

		if (!notification) {
			return;
		}

		if (!notification.read && onReadChange) {
			reading.run(() => onReadChange(notification, true));
		}

		onNotificationClick?.(notification);
	};

	const emptyState = () => {
		if (visible.length > 0 || hasMore) {
			return null;
		}

		return notifications.length === 0 ? (
			<EmptyState
				size="sm"
				icon={<IconInbox aria-hidden />}
				title={emptyTitle}
				description={emptyDescription}
				{...getStyles("empty")}
			/>
		) : (
			<EmptyState
				size="sm"
				icon={<IconCircleCheck aria-hidden />}
				title={noUnreadTitle}
				description={noUnreadDescription}
				{...getStyles("empty")}
			/>
		);
	};

	const empty = emptyState();

	const toolbar = (
		<Group justify="space-between" gap="xs" {...getStyles("header")}>
			<Tabs value={shown} onChange={(value) => value && setShown(value as NotificationInboxFilter)}>
				<Tabs.List aria-label={filterLabel}>
					<Tabs.Tab value="all">{allLabel}</Tabs.Tab>
					<Tabs.Tab value="unread">{unreadCount > 0 ? unreadCountLabel(unreadCount) : unreadLabel}</Tabs.Tab>
				</Tabs.List>
			</Tabs>
			{onMarkAllRead && (
				<Button
					variant="subtle"
					leftSection={<IconChecks size="1.1em" aria-hidden />}
					loading={readAll.pending}
					disabled={!hasUnread}
					onClick={() => readAll.run(onMarkAllRead)}
				>
					{markAllReadLabel}
				</Button>
			)}
		</Group>
	);

	const list = () => {
		if (renderDetails) {
			return (
				<SplitView
					items={page.items}
					value={openedId}
					onChange={open}
					renderItem={(notification) => (
						<NotificationRow
							notification={notification}
							selectable
							markingAll={readAll.pending}
							onNotificationClick={undefined}
							onReadChange={onReadChange}
							onArchive={archive}
							unreadLabel={unreadLabel}
							markReadLabel={markReadLabel}
							markUnreadLabel={markUnreadLabel}
							archiveLabel={archiveLabel}
							actionsLabel={actionsLabel}
							errorMessage={errorMessage}
							getStyles={getStyles}
						/>
					)}
					emptyList={empty}
					hasMore={page.hasMore}
					onLoadMore={page.onLoadMore}
					errorMessage={errorMessage}
					header={toolbar}
					withBorder={withBorder}
					flex={1}
					mih={0}
					classNames={{ item: classes.splitItem }}
				>
					{(notification) => (
						<NotificationDetail
							notification={notification}
							renderDetails={renderDetails}
							onReadChange={onReadChange}
							onArchive={archive}
							onArchived={() => setOpenedId(null)}
							markReadLabel={markReadLabel}
							markUnreadLabel={markUnreadLabel}
							archiveLabel={archiveLabel}
							errorMessage={errorMessage}
							getStyles={getStyles}
						/>
					)}
				</SplitView>
			);
		}

		if (empty) {
			return <RowList withBorder={withBorder} empty={empty} {...getStyles("list")} />;
		}

		return (
			<InfiniteFeed
				items={page.items}
				hasMore={page.hasMore}
				onLoadMore={page.onLoadMore}
				errorMessage={errorMessage}
				className={classes.feed}
				renderGroup={(items) =>
					items.length > 0 && (
						<RowList withBorder={withBorder} {...getStyles("list")}>
							{items.map((notification) => (
								<NotificationRow
									key={notification.id}
									notification={notification}
									selectable={false}
									markingAll={readAll.pending}
									onNotificationClick={onNotificationClick}
									onReadChange={onReadChange}
									onArchive={archive}
									unreadLabel={unreadLabel}
									markReadLabel={markReadLabel}
									markUnreadLabel={markUnreadLabel}
									archiveLabel={archiveLabel}
									actionsLabel={actionsLabel}
									errorMessage={errorMessage}
									getStyles={getStyles}
								/>
							))}
						</RowList>
					)
				}
			/>
		);
	};

	return (
		<Stack gap="sm" {...getStyles("root")} {...others}>
			{!renderDetails && toolbar}

			{(readAll.failure || reading.failure) && (
				<Text size="sm" c="danger" role="alert" {...getStyles("error")}>
					{readAll.failure ?? reading.failure}
				</Text>
			)}

			{list()}
		</Stack>
	);
});

NotificationInbox.classes = classes;
NotificationInbox.displayName = "mantine-saas-kit/NotificationInbox";
