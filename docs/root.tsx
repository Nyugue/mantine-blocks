import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";

import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
import { BlocksProvider, type Statuses } from "mantine-blocks";
import type { ReactNode } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";

const statuses = {
	invoice: { draft: "neutral", sent: "info", paid: "success", due: "warning", overdue: "danger" },
	issue: {
		backlog: "neutral",
		todo: "neutral",
		in_progress: "info",
		in_review: "warning",
		done: "success",
		canceled: "neutral",
	},
} satisfies Statuses;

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
				<BlocksProvider defaultColorScheme="auto" statuses={statuses} locale="en-US">
					{children}
				</BlocksProvider>
				<ScrollRestoration />
				<Scripts />
			</body>
		</html>
	);
}

export default function App() {
	return <Outlet />;
}
