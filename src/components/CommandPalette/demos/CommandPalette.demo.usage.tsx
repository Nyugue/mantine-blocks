import { Button, Group, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import {
	IconChecklist,
	IconDownload,
	IconInbox,
	IconLayoutDashboard,
	IconSearch,
	IconUserPlus,
} from "@tabler/icons-react";
import { useState } from "react";
import { useActions } from "../../../hooks/useActions";
import type { EntityOption } from "../../../shared/entitySearch";
import type { SidebarNavSection } from "../../SidebarNav/SidebarNav";
import { type CalculatorVariable, CommandPalette } from "../CommandPalette";

const code = `
import { Button, Group, Text } from "@mantine/core";
import { IconChecklist, IconDownload, IconInbox, IconLayoutDashboard, IconSearch, IconUserPlus } from "@tabler/icons-react";
import { type EntityOption, type SidebarNavSection, useActions } from "mantine-blocks";
import { type CalculatorVariable, CommandPalette } from "mantine-blocks/spotlight";
import { useState } from "react";

const navigation: SidebarNavSection[] = [
  {
    items: [
      { label: "Overview", href: "#overview", icon: <IconLayoutDashboard size="1.2em" /> },
      { label: "Inbox", href: "#inbox", icon: <IconInbox size="1.2em" /> },
    ],
  },
  { label: "Customers", items: [{ label: "Review queue", href: "#review", icon: <IconChecklist size="1.2em" /> }] },
];

const customers: EntityOption[] = [
  { id: "cus_1042", name: "Northwind Traders", description: "Business plan" },
  { id: "cus_1043", name: "Blue Harbor Studio", description: "Starter plan" },
  { id: "cus_1044", name: "Kestrel Analytics", description: "Business plan" },
  { id: "cus_1045", name: "Maple & Pine", description: "Starter plan" },
];

const variables: CalculatorVariable[] = [
  { name: "mrr", value: 18420, description: "Monthly recurring revenue" },
  { name: "seats", value: 37, description: "Seats in use" },
];

const searchCustomers = async (query: string) => {
  await new Promise((resolve) => setTimeout(resolve, 400));

  return customers.filter((customer) => customer.name.toLowerCase().includes(query.toLowerCase()));
};

function Demo() {
  const [opened, setOpened] = useState<EntityOption | null>(null);
  const [invited, setInvited] = useState(0);

  useActions([
    {
      id: "invite-people",
      label: "Invite people",
      group: "Workspace",
      icon: <IconUserPlus size="1.2em" />,
      keywords: ["member", "teammate"],
      run: async () => {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setInvited((count) => count + 1);
      },
    },
    {
      id: "export-invoices",
      label: "Export invoices",
      group: "Workspace",
      icon: <IconDownload size="1.2em" />,
      disabledReason: "Only admins can export invoices",
      run: () => {},
    },
  ]);

  return (
    <Group justify="space-between">
      <CommandPalette
        navigation={navigation}
        shortcut="mod+J"
        recordsLabel="Customers"
        search={searchCustomers}
        recents={customers.slice(0, 2)}
        onSelectRecord={setOpened}
        withCalculator
        variables={variables}
      >
        <Button variant="default" leftSection={<IconSearch size="1em" />}>
          Search
        </Button>
      </CommandPalette>
      <Text size="sm" c="dimmed">
        Opened: {opened?.name ?? "nothing"} · Invitations sent: {invited}
      </Text>
    </Group>
  );
}
`;

const navigation: SidebarNavSection[] = [
	{
		items: [
			{ label: "Overview", href: "#overview", icon: <IconLayoutDashboard size="1.2em" /> },
			{ label: "Inbox", href: "#inbox", icon: <IconInbox size="1.2em" /> },
		],
	},
	{ label: "Customers", items: [{ label: "Review queue", href: "#review", icon: <IconChecklist size="1.2em" /> }] },
];

const customers: EntityOption[] = [
	{ id: "cus_1042", name: "Northwind Traders", description: "Business plan" },
	{ id: "cus_1043", name: "Blue Harbor Studio", description: "Starter plan" },
	{ id: "cus_1044", name: "Kestrel Analytics", description: "Business plan" },
	{ id: "cus_1045", name: "Maple & Pine", description: "Starter plan" },
];

const variables: CalculatorVariable[] = [
	{ name: "mrr", value: 18420, description: "Monthly recurring revenue" },
	{ name: "seats", value: 37, description: "Seats in use" },
];

const searchCustomers = async (query: string) => {
	await new Promise((resolve) => setTimeout(resolve, 400));

	return customers.filter((customer) => customer.name.toLowerCase().includes(query.toLowerCase()));
};

function Demo() {
	const [opened, setOpened] = useState<EntityOption | null>(null);
	const [invited, setInvited] = useState(0);

	useActions([
		{
			id: "invite-people",
			label: "Invite people",
			group: "Workspace",
			icon: <IconUserPlus size="1.2em" />,
			keywords: ["member", "teammate"],
			run: async () => {
				await new Promise((resolve) => setTimeout(resolve, 1000));
				setInvited((count) => count + 1);
			},
		},
		{
			id: "export-invoices",
			label: "Export invoices",
			group: "Workspace",
			icon: <IconDownload size="1.2em" />,
			disabledReason: "Only admins can export invoices",
			run: () => {},
		},
	]);

	return (
		<Group justify="space-between">
			<CommandPalette
				navigation={navigation}
				shortcut="mod+J"
				recordsLabel="Customers"
				search={searchCustomers}
				recents={customers.slice(0, 2)}
				onSelectRecord={setOpened}
				withCalculator
				variables={variables}
			>
				<Button variant="default" leftSection={<IconSearch size="1em" />}>
					Search
				</Button>
			</CommandPalette>
			<Text size="sm" c="dimmed">
				Opened: {opened?.name ?? "nothing"} · Invitations sent: {invited}
			</Text>
		</Group>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
