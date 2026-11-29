import { useCallback, useEffect } from "react";

export function useUnsavedChangesGuard(dirty: boolean, message = "You have unsaved changes. Leave without saving?") {
	useEffect(() => {
		if (!dirty) return;

		const warn = (event: BeforeUnloadEvent) => event.preventDefault();

		window.addEventListener("beforeunload", warn);

		return () => window.removeEventListener("beforeunload", warn);
	}, [dirty]);

	const confirmLeave = useCallback(() => !dirty || window.confirm(message), [dirty, message]);

	return { confirmLeave };
}
