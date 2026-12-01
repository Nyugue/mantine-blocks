import { cloneElement, type MouseEvent, type ReactElement, type ReactNode, useState, useTransition } from "react";

export type Trigger = ReactElement<{ onClick?: (event: MouseEvent) => void }>;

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

export function useAsyncAction(errorMessage: ReactNode) {
	const [failure, setFailure] = useState<ReactNode>(null);
	const [pending, startTransition] = useTransition();

	const run = (action: () => unknown) =>
		startTransition(async () => {
			setFailure(null);

			try {
				await action();
			} catch (error) {
				setFailure(error instanceof Error ? error.message : errorMessage);
			}
		});

	return { pending, failure, run, clearFailure: () => setFailure(null) };
}
