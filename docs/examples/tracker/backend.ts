import { createLocalStorageAuth } from "../shared/localStorageAuth";
import { createLocalStorageBackend } from "../shared/localStorageBackend";
import { seedTracker } from "./data";

const namespace = "mantine-blocks:tracker";

const embedded = typeof window !== "undefined" && window.self !== window.top;

export const backend = createLocalStorageBackend({
	namespace,
	version: 6,
	seed: seedTracker,
	latency: embedded ? 0 : undefined,
	search: { issues: ["title"] },
});

export const demoPassword = "demo";

export const authProvider = createLocalStorageAuth({
	namespace,
	dataProvider: backend.dataProvider,
	defaultUserId: "usr_1",
	password: demoPassword,
	signInPath: "/examples/tracker/sign-in",
	homePath: "/examples/tracker/issues",
});
