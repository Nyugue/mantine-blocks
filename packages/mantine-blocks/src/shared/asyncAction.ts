import { cloneElement, type MouseEvent, type ReactElement, type ReactNode, useState, useTransition } from "react";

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

/** Runs an async action in a transition: `pending` while it runs, and `failure` holds its error's message, or `errorMessage`. `key` is the one the last run was given, to tell which of several buttons or rows it belongs to. */
export function useAsyncAction<Key extends string | number = string | number>(errorMessage: ReactNode) {
	const [failure, setFailure] = useState<ReactNode>(null);
	const [key, setKey] = useState<Key>();
	const [pending, startTransition] = useTransition();

	const run = (action: () => unknown, runKey?: Key) => {
		setKey(runKey);
		setFailure(null);
		startTransition(async () => {
			try {
				await action();
			} catch (error) {
				setFailure(error instanceof Error ? error.message : errorMessage);
			}
		});
	};

	return { pending, failure, key, run, clearFailure: () => setFailure(null) };
}
