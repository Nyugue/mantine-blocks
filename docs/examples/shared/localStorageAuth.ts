import type { AuthProvider, DataProvider } from "@refinedev/core";

export function createLocalStorageAuth({
	namespace,
	dataProvider,
	defaultUserId,
	password,
	signInPath,
	homePath,
}: {
	namespace: string;
	dataProvider: DataProvider;
	defaultUserId: string;
	password: string;
	signInPath: string;
	homePath: string;
}): AuthProvider {
	const sessionKey = `${namespace}:session`;

	const userId = (): string | null => {
		const stored = localStorage.getItem(sessionKey);

		return stored === null ? defaultUserId : JSON.parse(stored);
	};

	return {
		login: async ({ email, password: typed }: { email: string; password?: string }) => {
			const { data: users } = await dataProvider.getList({ resource: "users", pagination: { mode: "off" } });
			const user = users.find(
				(candidate) => !candidate.removedAt && String(candidate.email).toLowerCase() === email.toLowerCase(),
			);

			if (!user || typed !== password) return { success: false, error: new Error("Wrong email or password") };

			localStorage.setItem(sessionKey, JSON.stringify(user.id));

			return { success: true, redirectTo: homePath };
		},
		logout: async () => {
			localStorage.setItem(sessionKey, "null");

			return { success: true, redirectTo: signInPath };
		},
		check: async () => (userId() ? { authenticated: true } : { authenticated: false, redirectTo: signInPath }),
		getIdentity: async () => {
			const id = userId();

			return id ? (await dataProvider.getOne({ resource: "users", id })).data : null;
		},
		onError: async (error) => ({ error }),
	};
}
