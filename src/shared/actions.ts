import { createContext, type ReactNode } from "react";
import type { Shortcut } from "../components/ShortcutHint/ShortcutHint";

export interface Action {
	/** Unique across the app */
	id: string;
	label: string;
	/** Groups actions in the command palette and the shortcuts dialog */
	group?: string;
	description?: string;
	icon?: ReactNode;
	/** More words that find it in the command palette */
	keywords?: string[];
	/** Runs it, and lists it in the shortcuts dialog */
	shortcut?: Shortcut;
	/** Shows the action as unavailable, with this reason, and stops its shortcut */
	disabledReason?: ReactNode;
	/** May be async: until it settles, the palette and the shortcut ignore repeats */
	run: () => unknown;
}

export interface ActionsSnapshot {
	actions: Action[];
	running: ReadonlySet<string>;
}

const signatureOf = (actions: Action[]) =>
	JSON.stringify(
		actions.map(({ id, label, group, description, keywords, shortcut, disabledReason }) => [
			id,
			label,
			group,
			description,
			keywords,
			shortcut,
			typeof disabledReason === "string" ? disabledReason : Boolean(disabledReason),
		]),
	);

export function createActionStore() {
	const registered = new Map<string, Action[]>();
	const signatures = new Map<string, string>();
	const running = new Set<string>();
	const listeners = new Set<() => void>();
	let snapshot: ActionsSnapshot = { actions: [], running: new Set() };

	const changed = () => {
		snapshot = { actions: [...registered.values()].flat(), running: new Set(running) };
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
		set: (scope: string, actions: Action[]) => {
			const signature = signatureOf(actions);
			const unchanged = signatures.get(scope) === signature;

			registered.set(scope, actions);
			signatures.set(scope, signature);

			if (!unchanged) changed();
		},
		remove: (scope: string) => {
			registered.delete(scope);
			signatures.delete(scope);
			changed();
		},
		run: async (id: string) => {
			const action = [...registered.values()].flat().find((candidate) => candidate.id === id);

			if (!action || action.disabledReason || running.has(id)) return;

			running.add(id);
			changed();

			try {
				await action.run();
			} finally {
				running.delete(id);
				changed();
			}
		},
	};
}

export const ActionStoreContext = createContext<ReturnType<typeof createActionStore> | null>(null);
