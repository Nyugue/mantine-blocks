import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { AsyncState } from "mantine-blocks";
import { type InboxNotification, NotificationInbox } from "mantine-saas-kit";
import { type Identifier, ResourceContextProvider, useBasename, useRouterProvider, useSplatPathBase } from "ra-core";
import { type ComponentType, use } from "react";
import { DefinitionsContext, type ResourceDefinition } from "./defineResource";
import { ResourceDetailPage } from "./ResourceDetailPage";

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
	/** Offers to undo an archive */
	unarchive?: (notification: InboxNotification) => Promise<unknown>;
	/** Adds a button that marks every notification read */
	markAllRead?: () => Promise<unknown>;
}

const inboxKey = ["mantine-admin-kit", "inbox"];

interface RecordAddress {
	definition: ResourceDefinition;
	id: Identifier;
}

/** The record a notification's `href` leads to, at the kit's `/<resource>/<id>`, when its resource has a record page */
function useRecordOf() {
	const { matchPath } = useRouterProvider();
	const basename = useBasename();
	const definitions = use(DefinitionsContext);

	return (notification: InboxNotification): RecordAddress | undefined => {
		if (!notification.href) {
			return undefined;
		}

		const match = matchPath({ path: `${basename}/:resource/:id`, end: true }, notification.href);
		const definition = definitions.find(({ name }) => name === match?.params.resource);
		const id = match?.params.id;

		if (!definition || definition.show === false || !id || id === "create") {
			return undefined;
		}

		return { definition, id: decodeURIComponent(id) };
	};
}

/** A record's page in the inbox, under the inbox's address, so a page of your own reads its id as on its route */
function InboxRecord({ definition, id }: RecordAddress) {
	const { Routes, Route } = useRouterProvider();
	const base = useSplatPathBase();

	const Page: ComponentType = definition.show || ResourceDetailPage;

	return (
		<ResourceContextProvider value={definition.name}>
			<Routes location={`${base}/${encodeURIComponent(String(id))}`}>
				<Route path=":id/*" element={<Page />} />
			</Routes>
		</ResourceContextProvider>
	);
}

export function useUnreadCount(provider: InboxProvider | undefined) {
	const { data } = useQuery({
		queryKey: [...inboxKey, "unread"],
		queryFn: () => provider?.getUnreadCount() ?? 0,
		enabled: provider !== undefined,
	});

	return data;
}

export function InboxPage({ provider }: { provider: InboxProvider }) {
	const queryClient = useQueryClient();
	const inbox = useInfiniteQuery({
		queryKey: [...inboxKey, "notifications"],
		queryFn: ({ pageParam }) => provider.getNotifications({ cursor: pageParam }),
		initialPageParam: undefined as string | undefined,
		getNextPageParam: (page) => page.nextCursor,
	});
	const recordOf = useRecordOf();

	const refresh = () => queryClient.invalidateQueries({ queryKey: inboxKey });
	const record = (notification: InboxNotification) => {
		const address = recordOf(notification);

		return address && <InboxRecord {...address} />;
	};

	return (
		<AsyncState query={inbox}>
			<NotificationInbox
				h="calc(100% + 2 * var(--app-shell-padding))"
				m="calc(var(--app-shell-padding) * -1)"
				notifications={inbox.data?.pages.flatMap((page) => page.notifications) ?? []}
				renderDetails={record}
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
				onUnarchive={
					provider.unarchive &&
					(async (notification) => {
						await provider.unarchive?.(notification);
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
	);
}
