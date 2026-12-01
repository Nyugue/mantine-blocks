import { ActionIcon, AppShell, Burger, Button, Center, Group, Loader, Text, Tooltip } from "@mantine/core";
import { Refine, useInvalidate, useMenu } from "@refinedev/core";
import routerProvider from "@refinedev/react-router";
import { IconArrowLeft, IconListDetails, IconRestore } from "@tabler/icons-react";
import { ShortcutsDialog, SidebarNav, useAppFrame } from "mantine-blocks";
import { Link, Outlet, useLocation } from "react-router";
import { createLocalStorageBackend } from "../shared/localStorageBackend";
import { seedTracker } from "./data";

const embedded = typeof window !== "undefined" && window.self !== window.top;

const backend = createLocalStorageBackend({
	namespace: "mantine-blocks:tracker",
	version: 4,
	seed: seedTracker,
	latency: embedded ? 0 : undefined,
	search: { issues: ["title"] },
});

function TrackerFrame() {
	const frame = useAppFrame();
	const { menuItems } = useMenu();
	const { pathname } = useLocation();
	const invalidate = useInvalidate();

	const resetData = () => {
		backend.reset();
		void invalidate({ invalidates: ["all"] });
	};

	return (
		<AppShell header={{ height: 56 }} navbar={frame.navbar} padding="md">
			<AppShell.Header>
				<Group h="100%" px="md" justify="space-between" wrap="nowrap">
					<Group gap="sm" wrap="nowrap">
						<Burger {...frame.burger} />
						<Text fw={700}>Mantine-blocks example issue tracker</Text>
					</Group>
					<Button component={Link} to="/" variant="subtle" size="xs" leftSection={<IconArrowLeft size={16} />}>
						Docs
					</Button>
				</Group>
			</AppShell.Header>

			<AppShell.Navbar p="sm">
				<AppShell.Section grow>
					<SidebarNav
						sections={[{ items: menuItems.map(({ route = "", label = "", icon }) => ({ href: route, label, icon })) }]}
						currentPath={pathname}
						{...frame.nav}
					/>
				</AppShell.Section>
				<AppShell.Section>
					{frame.nav.collapsed ? (
						<Center>
							<Tooltip label="Reset demo data" position="right" withArrow>
								<ActionIcon variant="default" aria-label="Reset demo data" onClick={resetData}>
									<IconRestore size={16} />
								</ActionIcon>
							</Tooltip>
						</Center>
					) : (
						<Button variant="default" size="xs" leftSection={<IconRestore size={16} />} onClick={resetData} fullWidth>
							Reset demo data
						</Button>
					)}
				</AppShell.Section>
			</AppShell.Navbar>

			<AppShell.Main>
				<Outlet />
			</AppShell.Main>

			<ShortcutsDialog />
		</AppShell>
	);
}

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
			routerProvider={routerProvider}
			resources={[
				{ name: "issues", list: "/examples/tracker/issues", meta: { icon: <IconListDetails size={18} /> } },
				{ name: "users" },
				{ name: "views" },
			]}
			options={{ syncWithLocation: true, disableTelemetry: true }}
		>
			<TrackerFrame />
		</Refine>
	);
}
