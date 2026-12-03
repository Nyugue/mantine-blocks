import { useCallback, useEffect } from "react";

export function useUnsavedChangesGuard(
	/** Whether there are changes to lose: the browser warns before the page closes or reloads */
	dirty: boolean,
	/** The question `confirmLeave` asks */
	message = "You have unsaved changes. Leave without saving?",
) {
	useEffect(() => {
		if (!dirty) return;

		const warn = (event: BeforeUnloadEvent) => event.preventDefault();

		window.addEventListener("beforeunload", warn);

		return () => window.removeEventListener("beforeunload", warn);
	}, [dirty]);

	const confirmLeave = useCallback(() => !dirty || window.confirm(message), [dirty, message]);

	return {
		/** Asks before your app leaves the form, such as on a cancel button or in your router's blocker: true when there's nothing to lose or the user agrees */
		confirmLeave,
	};
}
