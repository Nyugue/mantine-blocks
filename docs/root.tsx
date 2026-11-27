import "@mantine/code-highlight/styles.css";
import "@mantine/core/styles.css";
import "@mantine/spotlight/styles.css";
import "@mantinex/demo/styles.css";

import { CodeHighlightAdapterProvider, createShikiAdapter } from "@mantine/code-highlight";
import { ColorSchemeScript, MantineProvider, mantineHtmlProps } from "@mantine/core";
import type { ReactNode } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import { Shell } from "./Shell";

const shikiAdapter = createShikiAdapter(async () => {
	const [{ createHighlighterCore }, { createJavaScriptRegexEngine }, { bundledLanguages }] = await Promise.all([
		import("shiki/core"),
		import("shiki/engine/javascript"),
		import("shiki/langs"),
	]);

	return createHighlighterCore({
		langs: [bundledLanguages.tsx, bundledLanguages.bash, bundledLanguages.css, bundledLanguages.json],
		themes: [],
		engine: createJavaScriptRegexEngine(),
	});
});

export function Layout({ children }: { children: ReactNode }) {
	return (
		<html lang="en" {...mantineHtmlProps}>
			<head>
				<meta charSet="UTF-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1.0" />
				<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
				<ColorSchemeScript defaultColorScheme="auto" />
				<Meta />
				<Links />
			</head>
			<body>
				<MantineProvider defaultColorScheme="auto">
					<CodeHighlightAdapterProvider adapter={shikiAdapter}>{children}</CodeHighlightAdapterProvider>
				</MantineProvider>
				<ScrollRestoration />
				<Scripts />
			</body>
		</html>
	);
}

export default function App() {
	return (
		<Shell>
			<Outlet />
		</Shell>
	);
}
