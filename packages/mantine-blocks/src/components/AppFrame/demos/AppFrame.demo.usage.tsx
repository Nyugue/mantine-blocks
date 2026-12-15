import { Box, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import {
	IconChartBar,
	IconChecklist,
	IconHelp,
	IconInbox,
	IconLayoutDashboard,
	IconSettings,
	IconUsers,
} from "@tabler/icons-react";
import { useState } from "react";
import { CommandPalette } from "../../CommandPalette/CommandPalette";
import type { SidebarNavSection } from "../../SidebarNav/SidebarNav";
import { UserMenu } from "../../UserMenu/UserMenu";
import { AppFrame } from "../AppFrame";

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

const bottomSections: SidebarNavSection[] = [
	{
		items: [
			{ label: "Settings", href: "/settings", icon: <IconSettings size="1.2em" /> },
			{ label: "Help", href: "/help", icon: <IconHelp size="1.2em" /> },
		],
	},
];

const user = { name: "Ada Moreau", email: "ada@example.com" };

function Demo() {
	const [path, setPath] = useState("/reports/revenue");

	return (
		<Box h={640} bd="1px solid var(--mantine-color-default-border)" bdrs="md" style={{ overflow: "hidden" }}>
			<AppFrame
				mode="static"
				title="Acme"
				sections={sections}
				bottomSections={bottomSections}
				currentPath={path}
				onNavigate={(item, event) => {
					event.preventDefault();

					if (item.href) {
						setPath(item.href);
					}
				}}
				storageKey="app-frame-demo"
				search={<CommandPalette shortcut={null} />}
				userMenu={<UserMenu user={user} />}
			>
				<Text size="sm" c="dimmed">
					Collapse the sidebar with the burger or mod+B.
				</Text>
			</AppFrame>
		</Box>
	);
}

const code = `
import { Text } from "@mantine/core";
import { IconChartBar, IconChecklist, IconHelp, IconInbox, IconLayoutDashboard, IconSettings, IconUsers } from "@tabler/icons-react";
import { AppFrame, CommandPalette, type SidebarNavSection, UserMenu } from "mantine-blocks";
import { useLocation } from "react-router";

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

const bottomSections: SidebarNavSection[] = [
  {
    items: [
      { label: "Settings", href: "/settings", icon: <IconSettings size="1.2em" /> },
      { label: "Help", href: "/help", icon: <IconHelp size="1.2em" /> },
    ],
  },
];

const user = { name: "Ada Moreau", email: "ada@example.com" };

function App() {
  const { pathname } = useLocation();

  return (
    <AppFrame
      title="Acme"
      sections={sections}
      bottomSections={bottomSections}
      currentPath={pathname}
      search={<CommandPalette />}
      userMenu={<UserMenu user={user} />}
    >
      <Text size="sm" c="dimmed">
        Collapse the sidebar with the burger or mod+B.
      </Text>
    </AppFrame>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
