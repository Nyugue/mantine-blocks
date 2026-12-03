import type { AccessControlProvider, CreateParams, DataProvider } from "@refinedev/core";
import { createLocalStorageAuth } from "../shared/localStorageAuth";
import { createLocalStorageBackend } from "../shared/localStorageBackend";
import { permissions, type Role, seedTracker, type User } from "./data";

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

export const backend = {
	...store,
	dataProvider: {
		...store.dataProvider,
		create: async (params: CreateParams) => {
			if (params.resource !== "apiKeys") return store.dataProvider.create(params);

			const secret = randomSecret();
			const { data } = await store.dataProvider.create({
				...params,
				variables: {
					...params.variables,
					hint: `trk_live_…${secret.slice(-4)}`,
					createdAt: new Date().toISOString(),
					lastUsedAt: null,
				},
			});

			return { data: { ...data, secret } };
		},
	} as DataProvider,
};

export const demoPassword = "demo";

export const authProvider = createLocalStorageAuth({
	namespace,
	dataProvider: backend.dataProvider,
	defaultUserId: "usr_1",
	password: demoPassword,
	signInPath: "/examples/tracker/sign-in",
	homePath: "/examples/tracker/issues",
});

export const accessControlProvider: AccessControlProvider = {
	can: async ({ resource, action }) => {
		const user = (await authProvider.getIdentity?.()) as User | null;
		const permission = permissions.find(({ id }) => id === `${resource}.${action}`);

		if (!user || !permission) return { can: false };

		const { data: role } = await backend.dataProvider.getOne<Role>({ resource: "roles", id: user.role });
		const { id, label } = permission;

		return role.permissions.includes(id)
			? { can: true }
			: { can: false, reason: `The ${role.name} role can't ${label.charAt(0).toLowerCase()}${label.slice(1)}` };
	},
};
