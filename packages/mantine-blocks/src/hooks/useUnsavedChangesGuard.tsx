import { useCallback, useEffect } from "react";
import { useBlocksSettings } from "../theme/BlocksProvider";

export interface LeaveMessages {
	/** The question before leaving with unsaved changes @default "You have unsaved changes. Leave without saving?" */
	leaveMessage?: string;
	/** @default "Leave" */
	leaveLabel?: string;
	/** @default "Stay" */
	stayLabel?: string;
}

export const leaveDefaults = {
	leaveMessage: "You have unsaved changes. Leave without saving?",
	leaveLabel: "Leave",
	stayLabel: "Stay",
} satisfies LeaveMessages;

export type UseUnsavedChangesGuardOptions = Pick<LeaveMessages, "leaveLabel" | "stayLabel">;

export function useUnsavedChangesGuard(
	/** Whether there are changes to lose: the browser warns before the page closes or reloads, and the leave modal asks before the app navigates away */
	dirty: boolean,
	/** The question `confirmLeave` and the leave modal ask */
	message = leaveDefaults.leaveMessage,
	{ leaveLabel = leaveDefaults.leaveLabel, stayLabel = leaveDefaults.stayLabel }: UseUnsavedChangesGuardOptions = {},
) {
	const confirmLeave = useCallback(() => !dirty || window.confirm(message), [dirty, message]);

	const { blockerComponent: Blocker } = useBlocksSettings();

	useEffect(() => {
		if (!dirty) {
			return;
		}

		const warn = (event: BeforeUnloadEvent) => event.preventDefault();

		window.addEventListener("beforeunload", warn);

		return () => window.removeEventListener("beforeunload", warn);
	}, [dirty]);

	return {
		/** Asks before your app leaves the form, such as on a cancel button: true when there's nothing to lose or the user agrees */
		confirmLeave,
		/** Render it with the form: while `dirty`, it asks in a modal before the app navigates away, through the provider's `blockerComponent` */
		leaveModal: dirty ? <Blocker message={message} leaveLabel={leaveLabel} stayLabel={stayLabel} /> : null,
	};
}
