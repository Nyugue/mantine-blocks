import {
	ActionIcon,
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
	SegmentedControl,
	Stack,
	type StylesApiProps,
	Text,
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
	type UserChipUser,
	useAsyncAction,
	useBlocksSettings,
} from "mantine-blocks";
import { type ReactNode, useOptimistic } from "react";
import { RowList } from "../../shared/RowList";
import classes from "./NotificationInbox.module.css";

export interface InboxNotification {
	id: string | number;
	/** Who did it, shown as an avatar: a person, a system job or an API key */
	actor?: UserChipUser;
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
	| "empty";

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
	/** Adds a button that marks every notification read, which may be async */
	onMarkAllRead?: () => unknown;
	/** More notifications come after these */
	hasMore?: boolean;
	/** Loads the next ones when the end of the list scrolls into view, or from its button. It may be async. */
	onLoadMore?: () => unknown;
	/** Which notifications show */
	filter?: NotificationInboxFilter;
	/** @default "all" */
	defaultFilter?: NotificationInboxFilter;
	onFilterChange?: (filter: NotificationInboxFilter) => void;
	/** Frames the list @default true */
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
	withBorder: true,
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
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<NotificationInboxProps>;

const actorIcons = { system: IconRobot, api_key: IconKey };

function ActorAvatar({ actor }: { actor: UserChipUser | undefined }) {
	if (actor === undefined) {
		return (
			<Avatar size="md" color="neutral" aria-hidden>
				<IconBell size="1.1em" />
			</Avatar>
		);
	}

	if (actor.type === "system" || actor.type === "api_key") {
		const Icon = actorIcons[actor.type];

		return (
			<Avatar size="md" radius="sm" color="neutral" role="img" aria-label={actor.name}>
				<Icon size="1.1em" aria-hidden />
			</Avatar>
		);
	}

	return (
		<Avatar
			size="md"
			src={actor.avatarUrl}
			name={actor.name}
			color={actor.color ?? "initials"}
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
	markingAll: boolean;
	onNotificationClick: NotificationInboxProps["onNotificationClick"];
	onReadChange: NotificationInboxProps["onReadChange"];
	onArchive: NotificationInboxProps["onArchive"];
	getStyles: GetStylesApi<NotificationInboxFactory>;
}

function NotificationRow({
	notification,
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
			label={notification.title}
			description={notification.body}
			leftSection={
				<Group gap="xs" wrap="nowrap">
					<span {...getStyles("dot")}>{!read && <VisuallyHidden>{unreadLabel}</VisuallyHidden>}</span>
					<ActorAvatar actor={notification.actor} />
				</Group>
			}
			rightSection={<RelativeTime value={notification.createdAt} size="xs" c="dimmed" />}
			classNames={{ root: classes.content, body: classes.body, label: classes.title }}
		/>
	);

	const row = (
		<Box role="listitem" aria-busy={pending || undefined} mod={{ unread: !read, opens }} {...getStyles("row")}>
			{opens ? (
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

			{(onReadChange || onArchive) && (
				<div {...getStyles("actions")}>
					<Menu position="bottom-end">
						<Menu.Target>
							<ActionIcon variant="subtle" color="neutral" aria-label={actionsLabel(notification.title)}>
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

export const NotificationInbox = factory<NotificationInboxFactory>((_props) => {
	"use memo";

	const props = useProps("NotificationInbox", defaultProps, _props);
	const {
		notifications,
		onNotificationClick,
		onReadChange,
		onArchive,
		onMarkAllRead,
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

	const readAll = useAsyncAction(errorMessage);

	const newest = notifications.toSorted((first, second) => time(second) - time(first));
	const visible = shown === "unread" ? newest.filter((notification) => !notification.read) : newest;
	const hasUnread = notifications.some((notification) => !notification.read);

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

	return (
		<Stack gap="sm" {...getStyles("root")} {...others}>
			<Group justify="space-between" gap="xs" {...getStyles("header")}>
				<SegmentedControl
					size="xs"
					aria-label={filterLabel}
					data={[
						{ value: "all", label: allLabel },
						{ value: "unread", label: unreadLabel },
					]}
					value={shown}
					onChange={(value) => setShown(value as NotificationInboxFilter)}
				/>
				{onMarkAllRead && (
					<Button
						variant="default"
						size="xs"
						leftSection={<IconChecks size="1.1em" aria-hidden />}
						loading={readAll.pending}
						disabled={!hasUnread}
						onClick={() => readAll.run(onMarkAllRead)}
					>
						{markAllReadLabel}
					</Button>
				)}
			</Group>

			{readAll.failure && (
				<Text size="sm" c="danger" role="alert" {...getStyles("error")}>
					{readAll.failure}
				</Text>
			)}

			{empty ? (
				<RowList withBorder={withBorder} empty={empty} {...getStyles("list")} />
			) : (
				<InfiniteFeed
					items={visible}
					hasMore={hasMore}
					onLoadMore={onLoadMore}
					errorMessage={errorMessage}
					renderGroup={(items) =>
						items.length > 0 && (
							<RowList withBorder={withBorder} {...getStyles("list")}>
								{items.map((notification) => (
									<NotificationRow
										key={notification.id}
										notification={notification}
										markingAll={readAll.pending}
										onNotificationClick={onNotificationClick}
										onReadChange={onReadChange}
										onArchive={onArchive}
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
			)}
		</Stack>
	);
});

NotificationInbox.classes = classes;
NotificationInbox.displayName = "mantine-saas-kit/NotificationInbox";
