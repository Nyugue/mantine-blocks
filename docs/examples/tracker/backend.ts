import type { AuthProvider, CanResponse } from "@refinedev/core";
import { createLocalStorageAuth } from "../shared/localStorageAuth";
import { createLocalStorageBackend } from "../shared/localStorageBackend";
import { permissions, type Role, seedTracker, type User } from "./data";

const namespace = "mantine-blocks:tracker";

const embedded = typeof window !== "undefined" && window.self !== window.top;

export const backend = createLocalStorageBackend({
	namespace,
	version: 9,
	seed: seedTracker,
	latency: embedded ? 0 : undefined,
	search: { issues: ["title"] },
});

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
					: { can: false, reason: `The ${role.name} role can't ${label.toLowerCase()}` },
			]),
		);
	},
};
