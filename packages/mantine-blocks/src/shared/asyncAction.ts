import { MutationObserver, QueryClientContext } from "@tanstack/react-query";
import {
	cloneElement,
	type MouseEvent,
	type ReactElement,
	type ReactNode,
	use,
	useCallback,
	useState,
	useTransition,
} from "react";

export type Trigger = ReactElement<{ onClick?: (event: MouseEvent) => void }>;

/** Opens a dialog from its trigger element, keeping the trigger's own `onClick` */
export function withTrigger(trigger: Trigger | undefined, open: () => void) {
	return (
		trigger &&
		cloneElement(trigger, {
			onClick: (event: MouseEvent) => {
				trigger.props.onClick?.(event);
				open();
			},
		})
	);
}

/** Runs an app's callback as a TanStack Query mutation when the app has a client, so the client's `MutationCache` can refresh what it changed. The mutation is released once it settles, so the cache can collect it. */
export function useMutate() {
	const client = use(QueryClientContext);

	return useCallback(
		(action: () => unknown) => {
			if (!client) {
				return action();
			}

			const observer = new MutationObserver(client, { mutationFn: async () => action(), networkMode: "always" });

			return observer.mutate().finally(() => observer.reset());
		},
		[client],
	);
}

const messageOf = (error: unknown, errorMessage: ReactNode) => (error instanceof Error ? error.message : errorMessage);

/** Runs an async action in a transition: `pending` while it runs, and `failure` holds its error's message, or `errorMessage`. `key` is the one the last run was given, to tell which of several buttons or rows it belongs to. A `readOnly` action, such as loading more, changes nothing, so it isn't a mutation. */
export function useAsyncAction<Key extends string | number = string | number>(
	errorMessage: ReactNode,
	{ readOnly = false }: { readOnly?: boolean } = {},
) {
	const [failure, setFailure] = useState<ReactNode>(null);
	const [key, setKey] = useState<Key>();
	const [pending, startTransition] = useTransition();

	const clearFailure = useCallback(() => setFailure(null), []);

	const mutate = useMutate();

	const run = useCallback(
		(action: () => unknown, runKey?: Key) => {
			setKey(runKey);
			setFailure(null);
			const perform = readOnly ? action : () => mutate(action);

			startTransition(async () => {
				try {
					await perform();
				} catch (error) {
					setFailure(messageOf(error, errorMessage));
				}
			});
		},
		[readOnly, mutate, errorMessage],
	);

	return { pending, failure, key, run, clearFailure };
}

/** Runs actions that each belong to a key, such as the buttons of a table's rows, so several run at once and each key keeps its own pending state and failure */
export function useKeyedActions<Key extends string | number = string>(errorMessage: ReactNode) {
	const [pending, setPending] = useState<ReadonlySet<Key>>(() => new Set());
	const [failures, setFailures] = useState<ReadonlyMap<Key, ReactNode>>(() => new Map());

	const clearFailure = useCallback(
		(key: Key) =>
			setFailures((current) => {
				const next = new Map(current);

				next.delete(key);

				return next;
			}),
		[],
	);

	const mutate = useMutate();

	const run = useCallback(
		async (key: Key, action: () => unknown) => {
			setPending((current) => new Set(current).add(key));
			clearFailure(key);

			try {
				await mutate(action);
			} catch (error) {
				const message = messageOf(error, errorMessage);

				setFailures((current) => new Map(current).set(key, message));
			}

			setPending((current) => {
				const next = new Set(current);

				next.delete(key);

				return next;
			});
		},
		[mutate, errorMessage, clearFailure],
	);

	return { pending, failures, run, clearFailure };
}
