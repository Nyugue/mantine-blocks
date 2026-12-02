import { createLocalStorageBackend } from "../shared/localStorageBackend";
import { seedBackoffice } from "./data";

const embedded = typeof window !== "undefined" && window.self !== window.top;

export const backend = createLocalStorageBackend({
	namespace: "mantine-blocks:backoffice",
	version: 1,
	seed: seedBackoffice,
	latency: embedded ? 0 : undefined,
	search: { customers: ["name", "email", "id"] },
});
