import { defineResource, useResourceRecord } from "mantine-blocks";
import { useSyncExternalStore } from "react";
import { auth, backend } from "./backend";
import type { User } from "./data";

export const resources = [
	defineResource({ name: "issues", search: ["title"], data: backend.issues }),
	defineResource({ name: "events", data: backend.events }),
	defineResource({ name: "comments", data: backend.comments }),
	defineResource({ name: "views", data: backend.views }),
	defineResource({ name: "users", title: "name", data: backend.users }),
	defineResource({ name: "invites", data: backend.invites }),
	defineResource({ name: "roles", data: backend.roles }),
	defineResource({ name: "permissions", data: backend.permissions }),
	defineResource({ name: "subscriptions", data: backend.subscriptions }),
	defineResource({ name: "invoices", data: backend.invoices }),
	defineResource({ name: "apiScopes", data: backend.apiScopes }),
	defineResource({ name: "apiKeys", data: backend.apiKeys }),
];

const signedOut = () => null;

export const useUserId = () => useSyncExternalStore(auth.subscribe, auth.userId, signedOut);

/** The signed-in user, once loaded */
export function useMe() {
	return useResourceRecord<User>({ resource: "users", id: useUserId() ?? undefined }).record;
}
