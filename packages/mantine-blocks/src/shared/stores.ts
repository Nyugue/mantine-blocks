import { type NotificationsStore, notificationsStore } from "@mantine/notifications";
import { createStore, type MantineStore } from "@mantine/store";
import { createContext, use, useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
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
	if (hydrated) {
		return;
	}

	hydrated = true;
	localPreferences.setState((current) => ({ ...read(localStorage.getItem(storageKey)), ...current }));
	localPreferences.subscribe((state) => localStorage.setItem(storageKey, JSON.stringify(state)));
	window.addEventListener("storage", (event) => {
		if (event.key === storageKey) {
			localPreferences.setState(read(event.newValue));
		}
	});
}

export const PreferencesContext = createContext<PreferencesStore>(localPreferences);

/** One of the user's preferences, in the provider's `preferences` store. Without a key, it's plain state. */
export function usePreference<Value>(key: string | undefined, defaultValue: Value, ownStore?: PreferencesStore) {
	const fromContext = use(PreferencesContext);
	const store = ownStore ?? fromContext;
	const [unkeyed, setUnkeyed] = useState(defaultValue);

	const set = useCallback(
		(next: Value | ((current: Value) => Value)) => {
			const resolve = (current: Value) =>
				typeof next === "function" ? (next as (current: Value) => Value)(current) : next;

			if (key === undefined) {
				setUnkeyed(resolve);
			} else {
				store.setState((state) => ({ ...state, [key]: resolve((state[key] as Value | undefined) ?? defaultValue) }));
			}
		},
		[store, key, defaultValue],
	);
	const reset = useCallback(() => {
		if (key === undefined) {
			setUnkeyed(defaultValue);
		} else {
			store.setState((state) => {
				const others = { ...state };

				delete others[key];

				return others;
			});
		}
	}, [store, key, defaultValue]);

	const stored = useSyncExternalStore(
		store.subscribe,
		() => (key === undefined ? undefined : store.getState()[key]),
		() => (key === undefined || store === localPreferences ? undefined : store.getState()[key]),
	);

	useEffect(() => {
		if (store === localPreferences) {
			hydrateLocalPreferences();
		}
	}, [store]);

	const value = key === undefined ? unkeyed : ((stored as Value | undefined) ?? defaultValue);

	return [value, set, reset] as const;
}

const noChanges = {};

/** Like `usePreference` for a settings object, remembering only what the user changed, so later defaults still reach them */
export function useSettingsPreference<Value extends object>(
	key: string | undefined,
	defaults: Value,
	ownStore?: PreferencesStore,
) {
	const [changes, setChanges] = usePreference<Partial<Value>>(key, noChanges, ownStore);

	const value = useMemo((): Value => ({ ...defaults, ...changes }), [defaults, changes]);
	const set = useCallback(
		(next: Value | ((current: Value) => Value)) =>
			setChanges((current) => {
				const resolved = typeof next === "function" ? next({ ...defaults, ...current }) : next;
				const changed: Partial<Value> = {};

				for (const name of Object.keys(resolved) as (keyof Value)[]) {
					if (!Object.is(resolved[name], defaults[name])) {
						changed[name] = resolved[name];
					}
				}

				return changed;
			}),
		[defaults, setChanges],
	);

	return [value, set] as const;
}

export const NotificationsStoreContext = createContext<NotificationsStore>(notificationsStore);
