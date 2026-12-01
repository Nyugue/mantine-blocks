import { AppShell, Box, Burger, Group, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { IconChartBar, IconChecklist, IconInbox, IconLayoutDashboard, IconUsers } from "@tabler/icons-react";
import { useState } from "react";
import { useAppFrame } from "../../../hooks/useAppFrame";
import { SidebarNav, type SidebarNavSection } from "../SidebarNav";

const code = `
import { AppShell, Box, Burger, Group, Text } from "@mantine/core";
import { IconChartBar, IconChecklist, IconInbox, IconLayoutDashboard, IconUsers } from "@tabler/icons-react";
import { SidebarNav, type SidebarNavSection, useAppFrame } from "mantine-blocks";
import { useState } from "react";

const sections: SidebarNavSection[] = [
  {
    items: [
      { label: "Overview", href: "/overview", icon: <IconLayoutDashboard size="1.2em" /> },
      { label: "Inbox", href: "/inbox", icon: <IconInbox size="1.2em" />, badge: 1240 },
    ],
  },
  {
    label: "Customers",
    items: [
      { label: "Customers", href: "/customers", icon: <IconUsers size="1.2em" /> },
      { label: "Review queue", href: "/review", icon: <IconChecklist size="1.2em" />, badge: 4 },
    ],
  },
  {
    label: "Insights",
    items: [
      {
        label: "Reports",
        icon: <IconChartBar size="1.2em" />,
        items: [
          { label: "Revenue", href: "/reports/revenue" },
          { label: "Churn", href: "/reports/churn" },
        ],
      },
    ],
  },
];

function Demo() {
  const frame = useAppFrame({ storageKey: "sidebar-demo" });
  const [path, setPath] = useState("/reports/revenue");

  return (
    <Box h={480} bd="1px solid var(--mantine-color-default-border)" bdrs="md" style={{ overflow: "hidden" }}>
      <AppShell mode="static" header={{ height: 52 }} navbar={frame.navbar} resize={frame.resize} padding="md">
        <AppShell.Header>
          <Group h="100%" px="md" gap="sm">
            <Burger {...frame.burger} />
            <Text fw={600}>Acme</Text>
          </Group>
        </AppShell.Header>
        <AppShell.Navbar p="xs">
          <SidebarNav
            sections={sections}
            currentPath={path}
            {...frame.nav}
            onNavigate={(item, event) => {
              event.preventDefault();
              frame.nav.onNavigate();
              if (item.href) setPath(item.href);
            }}
          />
        </AppShell.Navbar>
        <AppShell.Main>
          <Text size="sm" c="dimmed">
            Collapse the sidebar with the burger or mod+B.
          </Text>
        </AppShell.Main>
      </AppShell>
    </Box>
  );
}
`;

const sections: SidebarNavSection[] = [
	{
		items: [
			{ label: "Overview", href: "/overview", icon: <IconLayoutDashboard size="1.2em" /> },
			{ label: "Inbox", href: "/inbox", icon: <IconInbox size="1.2em" />, badge: 1240 },
		],
	},
	{
		label: "Customers",
		items: [
			{ label: "Customers", href: "/customers", icon: <IconUsers size="1.2em" /> },
			{ label: "Review queue", href: "/review", icon: <IconChecklist size="1.2em" />, badge: 4 },
		],
	},
	{
		label: "Insights",
		items: [
			{
				label: "Reports",
				icon: <IconChartBar size="1.2em" />,
				items: [
					{ label: "Revenue", href: "/reports/revenue" },
					{ label: "Churn", href: "/reports/churn" },
				],
			},
		],
	},
];

function Demo() {
	const frame = useAppFrame({ storageKey: "sidebar-demo" });
	const [path, setPath] = useState("/reports/revenue");

	return (
		<Box h={480} bd="1px solid var(--mantine-color-default-border)" bdrs="md" style={{ overflow: "hidden" }}>
			<AppShell mode="static" header={{ height: 52 }} navbar={frame.navbar} resize={frame.resize} padding="md">
				<AppShell.Header>
					<Group h="100%" px="md" gap="sm">
						<Burger {...frame.burger} />
						<Text fw={600}>Acme</Text>
					</Group>
				</AppShell.Header>
				<AppShell.Navbar p="xs">
					<SidebarNav
						sections={sections}
						currentPath={path}
						{...frame.nav}
						onNavigate={(item, event) => {
							event.preventDefault();
							frame.nav.onNavigate();
							if (item.href) setPath(item.href);
						}}
					/>
				</AppShell.Navbar>
				<AppShell.Main>
					<Text size="sm" c="dimmed">
						Collapse the sidebar with the burger or mod+B.
					</Text>
				</AppShell.Main>
			</AppShell>
		</Box>
	);
}

export const frame: MantineDemo = { type: "code", component: Demo, code };
