import { useInfiniteQuery } from "@tanstack/react-query";
import { AsyncState } from "mantine-blocks";
import { NotificationInbox } from "mantine-saas-kit";
import { api } from "./api";

export function InboxPage() {
	const inbox = useInfiniteQuery({
		queryKey: ["inbox"],
		queryFn: ({ pageParam }) => api.inbox.list(pageParam),
		initialPageParam: 0,
		getNextPageParam: (page) => page.next,
	});

	return (
		<AsyncState query={inbox}>
			<NotificationInbox
				notifications={inbox.data?.pages.flatMap((page) => page.notifications) ?? []}
				hasMore={inbox.hasNextPage}
				onLoadMore={() => inbox.fetchNextPage({ throwOnError: true })}
				onReadChange={async (notification, read) => {
					await api.inbox.setRead(notification.id, read);
				}}
				onArchive={async (notification) => {
					await api.inbox.archive(notification.id);
				}}
				onUnarchive={async (notification) => {
					await api.inbox.unarchive(notification);
				}}
				onMarkAllRead={async () => {
					await api.inbox.readAll();
				}}
			/>
		</AsyncState>
	);
}
