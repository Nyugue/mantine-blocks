import type { AuthProvider, CanResponse, CreateParams, DataProvider } from "@refinedev/core";
import { createLocalStorageAuth } from "../shared/localStorageAuth";
import { createLocalStorageBackend } from "../shared/localStorageBackend";
import { permissions, type Role, seedTracker, type User } from "./data";

const namespace = "mantine-blocks:tracker";

const embedded = typeof window !== "undefined" && window.self !== window.top;

const store = createLocalStorageBackend({
	namespace,
	version: 10,
	seed: seedTracker,
	latency: embedded ? 0 : undefined,
	search: { issues: ["title"] },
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

const auth = createLocalStorageAuth({
	namespace,
	dataProvider: backend.dataProvider,
	defaultUserId: "usr_1",
	password: demoPassword,
	signInPath: "/examples/tracker/sign-in",
	homePath: "/examples/tracker/issues",
});

export type Access = Record<string, CanResponse>;

export const authProvider: AuthProvider = {
	...auth,
	getPermissions: async (): Promise<Access> => {
		const user = (await auth.getIdentity?.()) as User | null;

		if (!user) return {};

		const { data: role } = await backend.dataProvider.getOne<Role>({ resource: "roles", id: user.role });

		return Object.fromEntries(
			permissions.map(({ id, label }) => [
				id,
				role.permissions.includes(id)
					? { can: true }
					: { can: false, reason: `The ${role.name} role can't ${label.charAt(0).toLowerCase()}${label.slice(1)}` },
			]),
		);
	},
};
