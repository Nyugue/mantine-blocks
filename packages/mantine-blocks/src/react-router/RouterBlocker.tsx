import { useBlocker } from "react-router";
import { LeaveModal } from "../shared/LeaveModal";
import type { BlockerProps } from "../theme/BlocksProvider";

/** `BlocksProvider`'s `blockerComponent` for React Router: asks in a modal, through `useBlocker`, before the app leaves a form with unsaved changes */
export function RouterBlocker(texts: BlockerProps) {
	const blocker = useBlocker(true);

	return (
		<LeaveModal
			opened={blocker.state === "blocked"}
			onLeave={() => blocker.proceed?.()}
			onStay={() => blocker.reset?.()}
			{...texts}
		/>
	);
}
