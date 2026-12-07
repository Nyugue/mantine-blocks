import type { Can, SavedView } from "mantine-blocks";
import { createLocalStorageAuth } from "../shared/localStorageAuth";
import { createLocalStorageBackend } from "../shared/localStorageBackend";
import {
	type ApiKey,
	type ApiScope,
	type Comment,
	type Invite,
	type Invoice,
	type Issue,
	type IssueEvent,
	type Permission,
	permissions,
	type Role,
	type Subscription,
	seedTracker,
	type User,
} from "./data";

const namespace = "mantine-blocks:tracker";

const embedded = typeof window !== "undefined" && window.self !== window.top;

const store = createLocalStorageBackend({
	namespace,
	version: 11,
	seed: seedTracker,
	latency: embedded ? 0 : undefined,
});

const randomSecret = () =>
	`trk_live_${Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;

const apiKeys = store.collection<ApiKey>("apiKeys");

export const backend = {
	reset: store.reset,
	subscribe: store.subscribe,
	issues: store.collection<Issue>("issues"),
	events: store.collection<IssueEvent>("events"),
	comments: store.collection<Comment>("comments"),
	views: store.collection<SavedView>("views"),
	users: store.collection<User>("users"),
	invites: store.collection<Invite>("invites"),
	roles: store.collection<Role>("roles"),
	permissions: store.collection<Permission>("permissions"),
	subscriptions: store.collection<Subscription>("subscriptions"),
	invoices: store.collection<Invoice>("invoices"),
	apiScopes: store.collection<ApiScope>("apiScopes"),
	apiKeys: {
		...apiKeys,
		create: async (values: Partial<ApiKey>) => {
			const secret = randomSecret();
			const key = await apiKeys.create({
				...values,
				hint: `trk_live_…${secret.slice(-4)}`,
				createdAt: new Date().toISOString(),
				lastUsedAt: null,
			});

			return { ...key, secret };
		},
	},
};

export const demoPassword = "demo";

export const auth = createLocalStorageAuth({
	namespace,
	users: backend.users,
	defaultUserId: "usr_1",
	password: demoPassword,
});

export const can: Can = async ({ resource, action }) => {
	const userId = auth.userId();
	const permission = permissions.find(({ id }) => id === `${resource}.${action}`);

	if (!userId || !permission) return false;

	const role = await backend.roles.one((await backend.users.one(userId)).role);
	const { id, label } = permission;

	return (
		role.permissions.includes(id) || {
			can: false,
			reason: `The ${role.name} role can't ${label.charAt(0).toLowerCase()}${label.slice(1)}`,
		}
	);
};
