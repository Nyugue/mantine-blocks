import "mantine-datatable/styles.css";

import { AppShell, Burger, Button, Group, NavLink, Stack, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Refine, useInvalidate, useMenu } from "@refinedev/core";
import routerProvider from "@refinedev/react-router";
import { IconArrowLeft, IconListDetails, IconRestore } from "@tabler/icons-react";
import { Link, Outlet } from "react-router";
import { createLocalStorageBackend } from "../shared/localStorageBackend";
import { seedTracker } from "./data";

const backend = createLocalStorageBackend({
	namespace: "mantine-blocks:tracker",
	version: 1,
	seed: seedTracker,
	search: { issues: ["title"] },
});

function TrackerFrame() {
	const [opened, { toggle, close }] = useDisclosure();
	const { menuItems, selectedKey } = useMenu();
	const invalidate = useInvalidate();

	const resetData = () => {
		backend.reset();
		void invalidate({ invalidates: ["all"] });
	};

	return (
		<AppShell
			header={{ height: 56 }}
			navbar={{ width: 240, breakpoint: "sm", collapsed: { mobile: !opened } }}
			padding="md"
		>
			<AppShell.Header>
				<Group h="100%" px="md" justify="space-between" wrap="nowrap">
					<Group gap="sm" wrap="nowrap">
						<Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" aria-label="Toggle navigation" />
						<Text fw={700}>Tracker</Text>
						<Text size="sm" c="dimmed" visibleFrom="xs">
							A mantine-blocks example
						</Text>
					</Group>
					<Button component={Link} to="/" variant="subtle" size="xs" leftSection={<IconArrowLeft size={16} />}>
						Docs
					</Button>
				</Group>
			</AppShell.Header>

			<AppShell.Navbar p="sm">
				<AppShell.Section grow>
					{menuItems.map(({ key, route = "", label, icon }) => (
						<NavLink
							key={key}
							component={Link}
							to={route}
							label={label}
							leftSection={icon}
							active={key === selectedKey}
							onClick={close}
						/>
					))}
				</AppShell.Section>
				<AppShell.Section>
					<Stack gap="xs">
						<Text size="xs" c="dimmed">
							Data lives in this browser's local storage. Calls take a few hundred milliseconds on purpose.
						</Text>
						<Button variant="default" size="xs" leftSection={<IconRestore size={16} />} onClick={resetData}>
							Reset demo data
						</Button>
					</Stack>
				</AppShell.Section>
			</AppShell.Navbar>

			<AppShell.Main>
				<Outlet />
			</AppShell.Main>
		</AppShell>
	);
}

export function meta() {
	return [{ title: "Tracker example | Mantine blocks" }];
}

export default function TrackerLayout() {
	return (
		<Refine
			dataProvider={backend.dataProvider}
			routerProvider={routerProvider}
			resources={[
				{ name: "issues", list: "/examples/tracker/issues", meta: { icon: <IconListDetails size={18} /> } },
				{ name: "users" },
			]}
			options={{ syncWithLocation: true, disableTelemetry: true }}
		>
			<TrackerFrame />
		</Refine>
	);
}
