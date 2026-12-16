import { Paper } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { IconChartBar, IconChecklist, IconInbox, IconLayoutDashboard, IconUsers } from "@tabler/icons-react";
import { useState } from "react";
import { SidebarNav, type SidebarNavSection } from "../SidebarNav";

const code = `
import { Paper } from "@mantine/core";
import { IconChartBar, IconChecklist, IconInbox, IconLayoutDashboard, IconUsers } from "@tabler/icons-react";
import { SidebarNav, type SidebarNavSection } from "mantine-blocks";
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
    collapsible: true,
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
  const [path, setPath] = useState("/reports/revenue");

  return (
    <Paper withBorder p="xs" maw={260}>
      <SidebarNav
        sections={sections}
        currentPath={path}
        onNavigate={(item, event) => {
          event.preventDefault();

          if (item.href) {
            setPath(item.href);
          }
        }}
      />
    </Paper>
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
		collapsible: true,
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
	const [path, setPath] = useState("/reports/revenue");

	return (
		<Paper withBorder p="xs" maw={260}>
			<SidebarNav
				sections={sections}
				currentPath={path}
				onNavigate={(item, event) => {
					event.preventDefault();

					if (item.href) {
						setPath(item.href);
					}
				}}
			/>
		</Paper>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
