// The packages, whose blocks take their sizes and layout from the theme and Mantine, checked by `blocks/no-local-design` and `check-css.mjs`
export const migrated = ["packages/*/src/**"];

// The theme is where a block's sizes come from
export const exempt = ["**/demos/**", "**/*.test.*", "packages/mantine-blocks/src/theme/**"];

// The theme's text roles, which a block names in a Text's or a Title's `size` and in a CSS module's font size
export const textRoles = ["detail", "section-label", "display"];

// The roles a block may name in a component's `size`: the text roles, `display` for an avatar or an icon heading a card, and `compact` for a button inside a line of text
export const sizeRoles = [...textRoles, "compact"];

// Mantine's breakpoints, which the theme keeps, as a container query's keys take them
export const breakpoints = ["36em", "48em", "62em", "75em", "88em"];

// A length is a decision for the theme, except zero, a hairline, a size that follows the text and the window's
const lengthPattern = /(?<![\w.#-])-?(?:\d*\.\d+|\d+)(?:px|rem|em|ch|ex|lh|vh|vw|dvh|svh|lvh|cqi|cqw)\b/g;
const followsText = new Set(["1em", "1lh", "1px", "100dvh", "100vh", "100dvw", "100vw"]);

export const lengthsIn = (text) =>
	[...text.matchAll(lengthPattern)]
		.map(([length]) => length)
		.filter((length) => !followsText.has(length) && Number.parseFloat(length) !== 0);
