import type { Collection } from "./localStorageBackend";

export function createLocalStorageAuth<User extends { id: string; email: string; removedAt?: string | null }>({
	namespace,
	users,
	defaultUserId,
	password,
}: {
	namespace: string;
	users: Collection<User>;
	defaultUserId: string;
	password: string;
}) {
	const sessionKey = `${namespace}:session`;
	const listeners = new Set<() => void>();

	const store = (userId: string | null) => {
		localStorage.setItem(sessionKey, JSON.stringify(userId));
		for (const listener of listeners) listener();
	};

	return {
		userId: (): string | null => {
			const stored = localStorage.getItem(sessionKey);

			return stored === null ? defaultUserId : JSON.parse(stored);
		},
		signIn: async ({ email, password: typed }: { email: string; password?: string }) => {
			const { records } = await users.list();
			const user = records.find(
				(candidate) => !candidate.removedAt && candidate.email.toLowerCase() === email.toLowerCase(),
			);

			if (!user || typed !== password) throw new Error("Wrong email or password");

			store(user.id);
		},
		signOut: () => store(null),
		subscribe: (listener: () => void) => {
			listeners.add(listener);

			return () => {
				listeners.delete(listener);
			};
		},
	};
}
