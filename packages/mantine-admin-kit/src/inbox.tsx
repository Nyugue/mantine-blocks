import { Stack } from "@mantine/core";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { AsyncState, PageHeader } from "mantine-blocks";
import { type InboxNotification, NotificationInbox } from "mantine-saas-kit";
import { useTranslate } from "ra-core";

export interface InboxProvider {
	/** A page of notifications, newest first, from `cursor`, with the cursor of the next page if there is one */
	getNotifications: (params: {
		cursor?: string;
	}) => Promise<{ notifications: InboxNotification[]; nextCursor?: string }>;
	/** How many are unread, which the sidebar shows */
	getUnreadCount: () => Promise<number>;
	setRead: (notification: InboxNotification, read: boolean) => Promise<unknown>;
	/** Gives each notification an Archive action */
	archive?: (notification: InboxNotification) => Promise<unknown>;
	/** Adds a button that marks every notification read */
	markAllRead?: () => Promise<unknown>;
}

const inboxKey = ["mantine-admin-kit", "inbox"];

export function useUnreadCount(provider: InboxProvider | undefined) {
	const { data } = useQuery({
		queryKey: [...inboxKey, "unread"],
		queryFn: () => provider?.getUnreadCount() ?? 0,
		enabled: provider !== undefined,
	});

	return data;
}

export function InboxPage({ provider }: { provider: InboxProvider }) {
	const translate = useTranslate();
	const queryClient = useQueryClient();
	const inbox = useInfiniteQuery({
		queryKey: [...inboxKey, "notifications"],
		queryFn: ({ pageParam }) => provider.getNotifications({ cursor: pageParam }),
		initialPageParam: undefined as string | undefined,
		getNextPageParam: (page) => page.nextCursor,
	});

	const refresh = () => queryClient.invalidateQueries({ queryKey: inboxKey });

	return (
		<Stack>
			<PageHeader title={translate("mantine-admin-kit.page.inbox", { _: "Inbox" })} />
			<AsyncState query={inbox}>
				<NotificationInbox
					notifications={inbox.data?.pages.flatMap((page) => page.notifications) ?? []}
					hasMore={inbox.hasNextPage}
					onLoadMore={() => inbox.fetchNextPage({ throwOnError: true })}
					onReadChange={async (notification, read) => {
						await provider.setRead(notification, read);
						await refresh();
					}}
					onArchive={
						provider.archive &&
						(async (notification) => {
							await provider.archive?.(notification);
							await refresh();
						})
					}
					onMarkAllRead={
						provider.markAllRead &&
						(async () => {
							await provider.markAllRead?.();
							await refresh();
						})
					}
				/>
			</AsyncState>
		</Stack>
	);
}
