import { Center, Loader } from "@mantine/core";
import { Refine } from "@refinedev/core";
import routerProvider from "@refinedev/react-router";
import { IconLayoutKanban, IconListDetails, IconSettings } from "@tabler/icons-react";
import { Outlet } from "react-router";
import { accessControlProvider, authProvider, backend } from "./backend";

export function meta() {
	return [{ title: "Tracker example | Mantine blocks" }];
}

export async function clientLoader() {
	return null;
}

clientLoader.hydrate = true as const;

export function HydrateFallback() {
	return (
		<Center h="100dvh">
			<Loader />
		</Center>
	);
}

export default function TrackerLayout() {
	return (
		<Refine
			dataProvider={backend.dataProvider}
			authProvider={authProvider}
			accessControlProvider={accessControlProvider}
			routerProvider={routerProvider}
			resources={[
				{
					name: "issues",
					list: "/examples/tracker/issues",
					meta: { icon: <IconListDetails size={18} />, search: ["title"] },
				},
				{
					name: "board",
					list: "/examples/tracker/board",
					meta: { label: "Board", icon: <IconLayoutKanban size={18} /> },
				},
				{
					name: "settings",
					list: "/examples/tracker/settings/members",
					meta: { label: "Settings", icon: <IconSettings size={18} />, matchPath: "/examples/tracker/settings" },
				},
				{ name: "users" },
				{ name: "invites" },
				{ name: "roles" },
				{ name: "permissions" },
				{ name: "apiKeys" },
				{ name: "apiScopes" },
				{ name: "subscriptions" },
				{ name: "invoices" },
				{ name: "views" },
				{ name: "events" },
				{ name: "comments" },
			]}
			options={{ syncWithLocation: true, disableTelemetry: true }}
		>
			<Outlet />
		</Refine>
	);
}
