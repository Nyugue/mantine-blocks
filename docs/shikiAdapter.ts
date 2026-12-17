import { createShikiAdapter } from "@mantine/code-highlight";

export const shikiAdapter = createShikiAdapter(async () => {
	const [{ createHighlighterCore }, { createJavaScriptRegexEngine }, { bundledLanguages }] = await Promise.all([
		import("shiki/core"),
		import("shiki/engine/javascript"),
		import("shiki/langs"),
	]);

	return createHighlighterCore({
		langs: [
			bundledLanguages.tsx,
			bundledLanguages.bash,
			bundledLanguages.css,
			bundledLanguages.json,
			bundledLanguages.diff,
			bundledLanguages.javascript,
			bundledLanguages.python,
		],
		themes: [],
		engine: createJavaScriptRegexEngine(),
	});
});
