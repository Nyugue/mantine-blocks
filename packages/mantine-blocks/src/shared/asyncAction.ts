import { MutationObserver, QueryClientContext } from "@tanstack/react-query";
import { cloneElement, type MouseEvent, type ReactElement, type ReactNode, use, useState, useTransition } from "react";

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

	return (action: () => unknown) => {
		if (!client) {
			return action();
		}

		const observer = new MutationObserver(client, { mutationFn: async () => action(), networkMode: "always" });

		return observer.mutate().finally(() => observer.reset());
	};
}

/** Runs an async action in a transition: `pending` while it runs, and `failure` holds its error's message, or `errorMessage`. `key` is the one the last run was given, to tell which of several buttons or rows it belongs to. A `readOnly` action, such as loading more, changes nothing, so it isn't a mutation. */
export function useAsyncAction<Key extends string | number = string | number>(
	errorMessage: ReactNode,
	{ readOnly = false }: { readOnly?: boolean } = {},
) {
	const [failure, setFailure] = useState<ReactNode>(null);
	const [key, setKey] = useState<Key>();
	const [pending, startTransition] = useTransition();

	const mutate = useMutate();
	const perform = readOnly ? (action: () => unknown) => action() : mutate;

	const run = (action: () => unknown, runKey?: Key) => {
		setKey(runKey);
		setFailure(null);
		startTransition(async () => {
			try {
				await perform(action);
			} catch (error) {
				setFailure(error instanceof Error ? error.message : errorMessage);
			}
		});
	};

	return { pending, failure, key, run, clearFailure: () => setFailure(null) };
}
