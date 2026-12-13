import type { AuthProvider } from "ra-core";

const signedIn = "posters-galore.email";

export const authProvider: AuthProvider = {
	login: async ({ email }) => localStorage.setItem(signedIn, email),
	logout: async () => localStorage.removeItem(signedIn),
	checkAuth: () => (localStorage.getItem(signedIn) ? Promise.resolve() : Promise.reject({ message: false })),
	checkError: async () => {},
	getIdentity: async () => ({ id: "jane", fullName: "Jane Doe", email: localStorage.getItem(signedIn) }),
};
