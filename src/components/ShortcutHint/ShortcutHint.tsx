import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Kbd,
	type MantineSize,
	type StylesApiProps,
	useProps,
	useStyles,
} from "@mantine/core";
import { useOs } from "@mantine/hooks";
import { Fragment, type ReactNode } from "react";
import classes from "./ShortcutHint.module.css";

export type ShortcutHintStylesNames = "root" | "key" | "separator";

type Modifier = "mod" | "meta" | "ctrl" | "shift" | "alt";

type NamedKey =
	| "Enter"
	| "Escape"
	| "Backspace"
	| "Delete"
	| "Tab"
	| "Space"
	| "ArrowUp"
	| "ArrowDown"
	| "ArrowLeft"
	| "ArrowRight"
	| "Home"
	| "End"
	| "PageUp"
	| "PageDown"
	| "Insert";

type FunctionKey = `F${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12}`;

type Letter =
	| "a"
	| "b"
	| "c"
	| "d"
	| "e"
	| "f"
	| "g"
	| "h"
	| "i"
	| "j"
	| "k"
	| "l"
	| "m"
	| "n"
	| "o"
	| "p"
	| "q"
	| "r"
	| "s"
	| "t"
	| "u"
	| "v"
	| "w"
	| "x"
	| "y"
	| "z";

type Digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";

type Key =
	| NamedKey
	| Lowercase<NamedKey>
	| FunctionKey
	| Lowercase<FunctionKey>
	| Letter
	| Uppercase<Letter>
	| Digit
	| "/"
	| ","
	| "."
	| "?";

export type Shortcut =
	| Key
	| `${Modifier}+${Key}`
	| `${Modifier}+${Modifier}+${Key}`
	| `${Modifier}+${Modifier}+${Modifier}+${Key}`;

export type ShortcutLabels = Partial<Record<Modifier | Lowercase<NamedKey>, string>>;

const appleSymbols: Record<string, string> = {
	mod: "⌘",
	meta: "⌘",
	ctrl: "⌃",
	shift: "⇧",
	alt: "⌥",
	enter: "↵",
	backspace: "⌫",
	delete: "⌦",
	tab: "⇥",
	arrowup: "↑",
	arrowdown: "↓",
	arrowleft: "←",
	arrowright: "→",
	home: "↖",
	end: "↘",
	pageup: "⇞",
	pagedown: "⇟",
};

const defaultLabels: Required<ShortcutLabels> = {
	mod: "Ctrl",
	meta: "Super",
	ctrl: "Ctrl",
	shift: "Shift",
	alt: "Alt",
	enter: "Enter",
	escape: "Esc",
	backspace: "Backspace",
	delete: "Del",
	tab: "Tab",
	space: "Space",
	arrowup: "↑",
	arrowdown: "↓",
	arrowleft: "←",
	arrowright: "→",
	home: "Home",
	end: "End",
	pageup: "PgUp",
	pagedown: "PgDn",
	insert: "Ins",
};

export interface ShortcutHintProps extends BoxProps, StylesApiProps<ShortcutHintFactory>, ElementProps<"span"> {
	/** A combination in Mantine's hotkey format, such as `"mod+K"`, whose keys are pressed together. An array shows several, with `separator` between them: alternatives by default, or a sequence such as `["g", "c"]` with `separator="then"`. */
	keys: Shortcut | Shortcut[];
	/** @default "xs" */
	size?: MantineSize;
	/** Shown between the combinations of an array, such as "then" for a sequence @default "or" */
	separator?: ReactNode;
	/** Text for keys without a symbol on the user's platform, `{ ctrl: "Strg" }` for example */
	labels?: ShortcutLabels;
}

export type ShortcutHintFactory = Factory<{
	props: ShortcutHintProps;
	ref: HTMLSpanElement;
	stylesNames: ShortcutHintStylesNames;
}>;

const defaultProps = {
	size: "xs",
	separator: "or",
} satisfies Partial<ShortcutHintProps>;

export const ShortcutHint = factory<ShortcutHintFactory>((_props) => {
	"use memo";

	const props = useProps("ShortcutHint", defaultProps, _props);
	const { keys, size, separator, labels, classNames, className, style, styles, unstyled, vars, attributes, ...others } =
		props;

	const getStyles = useStyles<ShortcutHintFactory>({
		name: "ShortcutHint",
		classes,
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const os = useOs();
	const apple = os === "macos" || os === "ios";
	const text: Record<string, string> = { ...defaultLabels, ...(os === "windows" && { meta: "Win" }), ...labels };

	const label = (key: string) =>
		(apple && appleSymbols[key.toLowerCase()]) || text[key.toLowerCase()] || key.toUpperCase();

	return (
		<Box component="span" {...getStyles("root")} {...others}>
			{[keys].flat().map((combination, index) => (
				<Fragment key={combination}>
					{index > 0 && <span {...getStyles("separator")}>{separator}</span>}
					{combination.split("+").map((key) => (
						<Kbd key={key} size={size} {...getStyles("key")}>
							{label(key)}
						</Kbd>
					))}
				</Fragment>
			))}
		</Box>
	);
});

ShortcutHint.classes = classes;
ShortcutHint.displayName = "mantine-blocks/ShortcutHint";
