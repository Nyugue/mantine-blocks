import { getHotkeyHandler, type HotkeyItem, useHotkeys } from "@mantine/hooks";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import type { Shortcut } from "../components/ShortcutHint/ShortcutHint";
import { hotkeysOf, useRegisterShortcuts } from "../shared/shortcuts";

export interface ScopedShortcut {
	/** A combination in Mantine's hotkey format, such as `"mod+K"`, or several alternatives */
	keys: Shortcut | Shortcut[];
	description: string;
	handler: (event: KeyboardEvent) => void;
}

const nonTextInputs = new Set(["checkbox", "radio", "button", "submit", "reset", "range", "color", "file"]);

const typing = (target: EventTarget) =>
	target instanceof HTMLElement &&
	(target.isContentEditable ||
		target instanceof HTMLTextAreaElement ||
		target instanceof HTMLSelectElement ||
		(target instanceof HTMLInputElement && !nonTextInputs.has(target.type)));

export function useShortcut(
	keys: Shortcut | Shortcut[] | null,
	handler: (event: KeyboardEvent) => void,
	{ description, group }: { description: string; group?: string },
) {
	const list = keys === null ? [] : [keys].flat();

	useHotkeys(list.flatMap(hotkeysOf).map((hotkey): HotkeyItem => [hotkey, handler]));
	useRegisterShortcuts(list.length > 0 ? [{ keys: list, description, group }] : []);
}

export function useShortcutScope(shortcuts: ScopedShortcut[], { group }: { group?: string } = {}) {
	useRegisterShortcuts(shortcuts.map(({ keys, description }) => ({ keys: [keys].flat(), description, group })));

	const handle = getHotkeyHandler(
		shortcuts.flatMap(({ keys, handler }) =>
			[keys]
				.flat()
				.flatMap(hotkeysOf)
				.map(
					(hotkey): HotkeyItem => [
						hotkey,
						(event) => {
							event.stopPropagation();
							handler(event);
						},
					],
				),
		),
	);

	return (event: ReactKeyboardEvent<HTMLElement>) => {
		if (!typing(event.target)) {
			handle(event);
		}
	};
}
