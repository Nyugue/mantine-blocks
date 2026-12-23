import { useClickOutside, useDisclosure, useHotkeys, usePageLeave } from "@mantine/hooks";
import { type FocusEvent, useRef } from "react";

const leaveEvents = ["pointermove", "pointerdown", "focusin"];

const openMenu = '[aria-haspopup][aria-expanded="true"], [data-expanded]:not([aria-expanded])';

/** Opens a collapsed sidebar while the pointer, the keyboard's focus or an open menu is in it */
export function usePeek(enabled: boolean) {
	const [opened, { open, close }] = useDisclosure();

	const ref = useRef<HTMLDivElement>(null);

	const peeking = enabled && opened;

	const closeUnlessMenuOpen = () => {
		if (!ref.current?.querySelector(openMenu)) {
			close();
		}
	};

	useClickOutside(closeUnlessMenuOpen, leaveEvents, () => [ref.current], peeking);
	usePageLeave(closeUnlessMenuOpen);
	useHotkeys([["Escape", closeUnlessMenuOpen, { preventDefault: false }]], [], true);

	const openOnFocus = (event: FocusEvent<HTMLDivElement>) => {
		if (event.target.matches(":focus-visible")) {
			open();
		}
	};

	return { peeking, close, targetProps: { ref, onPointerEnter: open, onFocus: openOnFocus } };
}
