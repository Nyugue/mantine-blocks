import "@mantine/core/styles.css";
import "@mantine/charts/styles.css";
import "@mantine/dates/styles.css";
import "@mantine/dropzone/styles.css";
import "@mantine/notifications/styles.css";
import "@mantine/spotlight/styles.css";
import "@xyflow/react/base.css";
import "mantine-datatable/styles.css";

import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
import { BlocksProvider, type Statuses } from "mantine-blocks";
import { NuqsAdapter } from "nuqs/adapters/react-router/v8";
import type { ComponentProps, ReactNode } from "react";
import { Link, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import { staffResource } from "./resources/demoBackend";

const statuses = {
	invoice: { draft: "neutral", sent: "info", paid: "success", due: "warning", overdue: "danger" },
	member: { active: "success", invited: "info", suspended: "neutral" },
	order: { pending: "warning", paid: "success", canceled: "neutral" },
	step: { completed: "success", running: "info", failed: "danger" },
	run: { queued: "neutral", running: "info", succeeded: "success", failed: "danger", canceled: "neutral" },
	delivery: { succeeded: "success", failed: "danger", pending: "info" },
	customer: { trialing: "info", active: "success", past_due: "warning", canceled: "neutral" },
	issue: {
		backlog: "neutral",
		todo: "neutral",
		in_progress: "info",
		in_review: "warning",
		done: "success",
		canceled: "neutral",
	},
} satisfies Statuses;

const defaultFormats = { locale: "en-US" };

const resources = [staffResource];

function RouterLink({ href = "", ...others }: ComponentProps<"a">) {
	return <Link to={href} {...others} />;
}

export function Layout({ children }: { children: ReactNode }) {
	return (
		<html lang="en" {...mantineHtmlProps}>
			<head>
				<meta charSet="UTF-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1.0" />
				<link rel="icon" type="image/svg+xml" href={`${import.meta.env.BASE_URL}favicon.svg`} />
				<ColorSchemeScript defaultColorScheme="auto" />
				<Meta />
				<Links />
			</head>
			<body>
				<BlocksProvider
					defaultColorScheme="auto"
					defaultTheme={{ primaryColor: "violet" }}
					statuses={statuses}
					defaultFormats={defaultFormats}
					linkComponent={RouterLink}
					resources={resources}
				>
					<NuqsAdapter>{children}</NuqsAdapter>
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
