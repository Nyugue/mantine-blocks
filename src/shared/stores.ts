import {
	type NotificationData,
	type NotificationsStore,
	notificationsStore,
	showNotification,
} from "@mantine/notifications";
import { createStore, type MantineStore, useStore } from "@mantine/store";
import { createContext, use, useCallback, useEffect, useState } from "react";
import type { createActionStore } from "./actions";
import type { createShortcutStore } from "./shortcuts";

/** What blocks remember for a user, by key: saved views, column layouts, the sidebar, drawer widths, the theme and the formats */
export type Preferences = Record<string, unknown>;
export type PreferencesStore = MantineStore<Preferences>;
export type ActionStore = ReturnType<typeof createActionStore>;
export type ShortcutStore = ReturnType<typeof createShortcutStore>;

export interface BlocksStores {
	/** What blocks remember for a user. Without it, they keep it in the browser's local storage. */
	preferences: PreferencesStore;
	/** The actions the command palette lists, which `useActions` registers */
	actions: ActionStore;
	/** The shortcuts the shortcuts dialog lists */
	shortcuts: ShortcutStore;
	/** Where blocks show their toasts, and what `Notifications` renders */
	notifications: NotificationsStore;
}

export const createPreferencesStore = (initial: Preferences = {}): PreferencesStore => createStore(initial);

const storageKey = "mantine-blocks:preferences";
const localPreferences = createPreferencesStore();
let hydrated = false;

const read = (text: string | null): Preferences => {
	try {
		const stored: unknown = JSON.parse(text ?? "{}");

		return typeof stored === "object" && stored !== null && !Array.isArray(stored) ? (stored as Preferences) : {};
	} catch {
		return {};
	}
};

function hydrateLocalPreferences() {
	if (hydrated) return;

	hydrated = true;
	localPreferences.setState((current) => ({ ...read(localStorage.getItem(storageKey)), ...current }));
	localPreferences.subscribe((state) => localStorage.setItem(storageKey, JSON.stringify(state)));
	window.addEventListener("storage", (event) => {
		if (event.key === storageKey) localPreferences.setState(read(event.newValue));
	});
}

export const PreferencesContext = createContext<PreferencesStore>(localPreferences);

/** One of the user's preferences, in the provider's `preferences` store. Without a key, it's plain state. */
export function usePreference<Value>(key: string | undefined, defaultValue: Value, ownStore?: PreferencesStore) {
	const fromContext = use(PreferencesContext);
	const store = ownStore ?? fromContext;
	const stored = useStore(store);
	const [unkeyed, setUnkeyed] = useState(defaultValue);

	useEffect(() => {
		if (store === localPreferences) hydrateLocalPreferences();
	}, [store]);

	const value = key === undefined ? unkeyed : ((stored[key] as Value | undefined) ?? defaultValue);

	const set = useCallback(
		(next: Value | ((current: Value) => Value)) => {
			const resolve = (current: Value) =>
				typeof next === "function" ? (next as (current: Value) => Value)(current) : next;

			if (key === undefined) setUnkeyed(resolve);
			else store.setState((state) => ({ ...state, [key]: resolve((state[key] as Value | undefined) ?? defaultValue) }));
		},
		[store, key, defaultValue],
	);

	const reset = useCallback(() => {
		if (key === undefined) setUnkeyed(defaultValue);
		else store.setState(({ [key]: _removed, ...others }) => others);
	}, [store, key, defaultValue]);

	return [value, set, reset] as const;
}

export const NotificationsStoreContext = createContext<NotificationsStore>(notificationsStore);

/** Shows a toast in the provider's `notifications` store */
export function useNotify() {
	const store = use(NotificationsStoreContext);

	return useCallback((notification: NotificationData) => showNotification(notification, store), [store]);
}
