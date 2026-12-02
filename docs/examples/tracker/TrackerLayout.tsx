import { Center, Loader } from "@mantine/core";
import { Refine } from "@refinedev/core";
import routerProvider from "@refinedev/react-router";
import { IconLayoutKanban, IconListDetails } from "@tabler/icons-react";
import { Outlet } from "react-router";
import { authProvider, backend } from "./backend";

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
			routerProvider={routerProvider}
			resources={[
				{ name: "issues", list: "/examples/tracker/issues", meta: { icon: <IconListDetails size={18} /> } },
				{
					name: "board",
					list: "/examples/tracker/board",
					meta: { label: "Board", icon: <IconLayoutKanban size={18} /> },
				},
				{ name: "users" },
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
