import { type HotkeyItem, useHotkeys } from "@mantine/hooks";
import { use, useEffect, useId, useSyncExternalStore } from "react";
import { type Action, ActionStoreContext, type ActionsSnapshot } from "../shared/actions";
import { useMutate } from "../shared/asyncAction";
import { hotkeysOf, useRegisterShortcuts } from "../shared/shortcuts";

/** Registers an app's commands with the palette and their shortcuts, each run as a mutation so the queries on screen refresh once it succeeds */
export function useActions(registered: Action[]) {
	const mutate = useMutate();

	useRegisterActions(
		registered.map((action) => {
			const { run } = action;

			return run ? { ...action, run: () => mutate(run) } : action;
		}),
	);
}

/** Registers a block's own actions as they are: their runs already go through `useAsyncAction`, or only open a dialog */
export function useRegisterActions(actions: Action[]) {
	const store = use(ActionStoreContext);

	const scope = useId();

	useHotkeys(
		actions.flatMap(({ id, shortcut, disabledReason, run }) =>
			shortcut
				? hotkeysOf(shortcut).map(
						(hotkey): HotkeyItem => [hotkey, () => (store ? store.run(id) : !disabledReason && run())],
					)
				: [],
		),
	);
	useRegisterShortcuts(
		actions.flatMap(({ label, group, shortcut }) =>
			shortcut ? [{ keys: [shortcut], description: label, group }] : [],
		),
	);

	useEffect(() => {
		store?.set(scope, actions);
	});
	useEffect(() => () => store?.remove(scope), [store, scope]);
}

const nothing: ActionsSnapshot = { actions: [], running: new Set() };
const subscribeToNothing = () => () => {};
const getNothing = () => nothing;

export function useRegisteredActions() {
	const store = use(ActionStoreContext);
	const snapshot = useSyncExternalStore(
		store?.subscribe ?? subscribeToNothing,
		store?.getSnapshot ?? getNothing,
		store?.getSnapshot ?? getNothing,
	);

	return { ...snapshot, run: (id: string) => store?.run(id) };
}
