import { Stack } from "@mantine/core";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { AsyncState, PageHeader } from "mantine-blocks";
import { NotificationInbox } from "mantine-saas-kit";
import { api } from "./api";

export function InboxPage() {
	const queryClient = useQueryClient();
	const inbox = useInfiniteQuery({
		queryKey: ["inbox"],
		queryFn: ({ pageParam }) => api.inbox.list(pageParam),
		initialPageParam: 0,
		getNextPageParam: (page) => page.next,
	});

	const refetch = () => queryClient.invalidateQueries({ queryKey: ["inbox"] });

	return (
		<Stack p="lg" gap="lg">
			<PageHeader title="Inbox" description="What happened in the workspace, newest first" />
			<AsyncState query={inbox}>
				<NotificationInbox
					notifications={inbox.data?.pages.flatMap((page) => page.notifications) ?? []}
					hasMore={inbox.hasNextPage}
					onLoadMore={() => inbox.fetchNextPage({ throwOnError: true })}
					onReadChange={async (notification, read) => {
						await api.inbox.setRead(notification.id, read);
						await refetch();
					}}
					onArchive={async (notification) => {
						await api.inbox.archive(notification.id);
						await refetch();
					}}
					onMarkAllRead={async () => {
						await api.inbox.readAll();
						await refetch();
					}}
				/>
			</AsyncState>
		</Stack>
	);
}
