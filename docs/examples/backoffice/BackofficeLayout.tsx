import { Center, Loader } from "@mantine/core";
import { Refine } from "@refinedev/core";
import routerProvider from "@refinedev/react-router";
import { IconBuildingStore, IconHistory, IconLayoutDashboard } from "@tabler/icons-react";
import { Outlet } from "react-router";
import { backend } from "./backend";

export function meta() {
	return [{ title: "Back office example | Mantine blocks" }];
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

export default function BackofficeLayout() {
	return (
		<Refine
			dataProvider={backend.dataProvider}
			routerProvider={routerProvider}
			resources={[
				{
					name: "overview",
					list: "/examples/backoffice",
					meta: { label: "Overview", icon: <IconLayoutDashboard size={18} /> },
				},
				{
					name: "customers",
					list: "/examples/backoffice/customers",
					show: "/examples/backoffice/customers/:id",
					create: "/examples/backoffice/customers/new",
					edit: "/examples/backoffice/customers/:id/edit",
					meta: {
						icon: <IconBuildingStore size={18} />,
						idPrefix: "cus_",
						title: "name",
						search: ["name", "email", "id"],
					},
				},
				{
					name: "auditEvents",
					list: "/examples/backoffice/audit-log",
					meta: { label: "Audit log", icon: <IconHistory size={18} />, search: ["customerName"] },
				},
				{ name: "invoices" },
				{ name: "staff", meta: { title: "name", search: ["name", "email"] } },
			]}
			options={{
				syncWithLocation: false,
				disableTelemetry: true,
				redirect: { afterCreate: "show", afterEdit: "show" },
			}}
		>
			<Outlet />
		</Refine>
	);
}
