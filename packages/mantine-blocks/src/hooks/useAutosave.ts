import { useDebouncedCallback } from "@mantine/hooks";
import { useCallback, useRef, useState } from "react";
import { type LeaveMessages, useUnsavedChangesGuard } from "./useUnsavedChangesGuard";

export type AutosaveState = "idle" | "saving" | "saved" | "failed";

export interface UseAutosaveOptions extends LeaveMessages {
	/** How long typing pauses before a save, in milliseconds @default 1000 */
	delay?: number;
}

interface Queue<Values> {
	waiting: boolean;
	running: boolean;
	next?: { values: Values };
	failed?: { values: Values };
}

export function useAutosave<Values>(
	/** Saves the values, and may be async: the status waits for it, and shows its error if it throws */
	save: (values: Values) => unknown,
	{ delay = 1000, leaveMessage, leaveLabel, stayLabel }: UseAutosaveOptions = {},
) {
	const [status, setStatus] = useState<AutosaveState>("idle");
	const [error, setError] = useState<string | null>(null);

	const queue = useRef<Queue<Values>>({ waiting: false, running: false });

	const { leaveModal } = useUnsavedChangesGuard(status === "saving" || status === "failed", leaveMessage, {
		leaveLabel,
		stayLabel,
	});

	const run = async () => {
		const current = queue.current;

		current.waiting = false;

		if (current.running || !current.next) {
			return;
		}

		const { values } = current.next;

		current.next = undefined;
		current.running = true;

		try {
			await save(values);
			current.failed = undefined;

			if (!current.next) {
				setStatus("saved");
				setError(null);
			}
		} catch (failure) {
			current.failed = { values };

			if (!current.next) {
				setStatus("failed");
				setError(failure instanceof Error ? failure.message : null);
			}
		}

		current.running = false;

		if (current.next && !current.waiting) {
			await run();
		}
	};

	const debounced = useDebouncedCallback(run, { delay, flushOnUnmount: true });

	const schedule = useCallback(
		(values: Values) => {
			queue.current.next = { values };
			queue.current.waiting = true;
			setStatus("saving");
			debounced();
		},
		[debounced],
	);
	const retry = useCallback(() => {
		const current = queue.current;

		if (!current.next && current.failed) {
			current.next = current.failed;
		}

		setStatus("saving");
		debounced();
		debounced.flush();
	}, [debounced]);
	const flush = useCallback(() => debounced.flush(), [debounced]);

	return {
		/** `saving` from a change until it's saved, then `saved`, or `failed` when the save throws, for `AutosaveStatus` */
		status,
		/** The failed save's error message */
		error,
		/** Saves these values after the pause, such as the form's values after each change */
		save: schedule,
		/** Saves the failed values again, at once */
		retry,
		/** Saves the waiting change at once, such as before leaving */
		flush,
		/** Render it with the form: while a change isn't saved, it asks in a modal before the app navigates away, through the provider's `blockerComponent` */
		leaveModal,
	};
}
