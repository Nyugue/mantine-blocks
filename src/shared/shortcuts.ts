import { createContext, use, useEffect, useId, useSyncExternalStore } from "react";
import type { Shortcut } from "../components/ShortcutHint/ShortcutHint";

export interface RegisteredShortcut {
	keys: Shortcut[];
	description: string;
	group?: string;
}

export function createShortcutStore() {
	const registered = new Map<string, RegisteredShortcut[]>();
	const listeners = new Set<() => void>();
	let snapshot: RegisteredShortcut[] = [];

	const changed = () => {
		snapshot = [...registered.values()].flat();
		for (const listener of listeners) listener();
	};

	return {
		subscribe: (listener: () => void) => {
			listeners.add(listener);

			return () => {
				listeners.delete(listener);
			};
		},
		getSnapshot: () => snapshot,
		set: (id: string, shortcuts: RegisteredShortcut[]) => {
			registered.set(id, shortcuts);
			changed();
		},
		remove: (id: string) => {
			registered.delete(id);
			changed();
		},
	};
}

export const ShortcutStoreContext = createContext<ReturnType<typeof createShortcutStore> | null>(null);

export function useRegisterShortcuts(shortcuts: RegisteredShortcut[]) {
	const store = use(ShortcutStoreContext);
	const id = useId();
	const signature = JSON.stringify(shortcuts);

	useEffect(() => {
		if (!store) return;

		store.set(id, JSON.parse(signature));

		return () => store.remove(id);
	}, [store, id, signature]);
}

const nothing: RegisteredShortcut[] = [];
const subscribeToNothing = () => () => {};
const getNothing = () => nothing;

export function useRegisteredShortcuts() {
	const store = use(ShortcutStoreContext);

	return useSyncExternalStore(
		store?.subscribe ?? subscribeToNothing,
		store?.getSnapshot ?? getNothing,
		store?.getSnapshot ?? getNothing,
	);
}

export const hotkeysOf = (keys: Shortcut) =>
	/(^|\+)[^a-z0-9+]$/i.test(keys) && !keys.includes("shift+") ? [keys, `shift+${keys}`] : [keys];
