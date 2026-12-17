import { Button, Group, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import type { ReactNode } from "react";
import { useNotificationsStore } from "../hooks/useNotificationsStore";
import { useMutate } from "./asyncAction";

/** Runs at once and offers to undo, in place of asking first */
export interface Undoable {
	/** Shows a notification once `run` succeeds, whose button undoes it through this, with what `run` returned */
	// biome-ignore lint/suspicious/noExplicitAny: whatever `run` returned
	undo?: (result: any) => unknown;
	/** The notification's text, such as "Order archived" @default the label */
	doneMessage?: ReactNode;
}

// biome-ignore lint/suspicious/noExplicitAny: the values of any fields
type UndoableAction = Undoable & { label: string; run?: (values: Record<string, any>) => unknown };

/** Wraps the `run` of an action with `undo`, so that once it succeeds a notification offers to undo it */
export function useUndoable({ undoLabel, errorMessage }: { undoLabel: ReactNode; errorMessage: ReactNode }) {
	const store = useNotificationsStore();
	const mutate = useMutate();

	const offer = (message: ReactNode, undo: () => unknown) => {
		const id = notifications.show(
			{
				message: (
					<Group justify="space-between" wrap="nowrap" gap="xs">
						<Text inherit>{message}</Text>
						<Button
							size="compact-sm"
							variant="subtle"
							onClick={async () => {
								notifications.hide(id, store);

								try {
									await mutate(undo);
								} catch (error) {
									notifications.show(
										{ color: "danger", message: error instanceof Error ? error.message : errorMessage },
										store,
									);
								}
							}}
						>
							{undoLabel}
						</Button>
					</Group>
				),
				withAutoCloseProgress: true,
			},
			store,
		);
	};

	return <Action extends UndoableAction>(action: Action): Action => {
		const { run, undo } = action;

		if (!run || !undo) {
			return action;
		}

		return {
			...action,
			run: async (values: Record<string, unknown>) => {
				const result = await run(values);

				offer(action.doneMessage ?? action.label, () => undo(result));

				return result;
			},
		};
	};
}
