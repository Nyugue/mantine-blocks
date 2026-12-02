import { Stack, Title } from "@mantine/core";
import { IconCreditCard, IconKey, IconShieldLock, IconUsers } from "@tabler/icons-react";
import { SettingsLayout } from "mantine-blocks";
import { Outlet, useLocation } from "react-router";

const sections = [
	{
		label: "Workspace",
		items: [
			{ href: "/examples/tracker/settings/members", label: "Members", icon: <IconUsers size={18} /> },
			{ href: "/examples/tracker/settings/roles", label: "Roles", icon: <IconShieldLock size={18} /> },
			{ href: "/examples/tracker/settings/api-keys", label: "API keys", icon: <IconKey size={18} /> },
			{ href: "/examples/tracker/settings/billing", label: "Billing", icon: <IconCreditCard size={18} /> },
		],
	},
];

export function meta() {
	return [{ title: "Settings | Tracker example | Mantine blocks" }];
}

export default function SettingsPage() {
	const { pathname } = useLocation();

	return (
		<Stack gap="md">
			<Title order={2}>Settings</Title>
			<SettingsLayout sections={sections} currentPath={pathname} backHref="/examples/tracker/settings">
				<Outlet />
			</SettingsLayout>
		</Stack>
	);
}
