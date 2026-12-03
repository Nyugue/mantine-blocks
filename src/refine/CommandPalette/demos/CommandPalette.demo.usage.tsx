import { Button, Group, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { type BaseRecord, type DataProvider, type GoFunction, Refine } from "@refinedev/core";
import { IconBuildingStore, IconReceipt, IconSearch } from "@tabler/icons-react";
import { useState } from "react";
import { CopyableText } from "../../../components/CopyableText/CopyableText";
import { CommandPalette } from "../CommandPalette";

const records: Record<string, BaseRecord[]> = {
	customers: [
		{ id: "cus_8f2KqL", name: "Acme Logistics" },
		{ id: "cus_3nT7wB", name: "Orbit Labs" },
	],
	invoices: [{ id: "inv_Q4xP9z", number: "INV-1042" }],
};

const dataProvider = {
	getOne: async ({ resource, id }) => {
		await new Promise((resolve) => setTimeout(resolve, 300));
		const record = records[resource]?.find((item) => item.id === id);

		if (!record) throw Object.assign(new Error(`No ${resource} with id ${id}`), { statusCode: 404 });
		return { data: record };
	},
} as DataProvider;

const resources = [
	{
		name: "customers",
		show: "#customers/:id",
		meta: { label: "Customers", idPrefix: "cus_", title: "name", icon: <IconBuildingStore size="1em" /> },
	},
	{
		name: "invoices",
		show: "#invoices/:id",
		meta: { label: "Invoices", idPrefix: "inv_", title: "number", icon: <IconReceipt size="1em" /> },
	},
];

function Demo() {
	const [opened, setOpened] = useState<string>();
	const go: GoFunction = ({ to }) => setOpened(to);

	return (
		<Refine
			dataProvider={dataProvider}
			routerProvider={{ go: () => go }}
			resources={resources}
			options={{ disableTelemetry: true }}
		>
			<Group justify="space-between">
				<CommandPalette shortcut="mod+J">
					<Button variant="default" leftSection={<IconSearch size="1em" />}>
						Search
					</Button>
				</CommandPalette>
				<Group gap="xs">
					<Text size="sm" c="dimmed">
						Paste an id:
					</Text>
					<CopyableText value="cus_8f2KqL" monospace />
					<CopyableText value="inv_Q4xP9z" monospace />
				</Group>
			</Group>
			{opened && (
				<Text size="sm" mt="sm">
					Opened {opened}
				</Text>
			)}
		</Refine>
	);
}

const code = `
import { Button } from "@mantine/core";
import { Refine } from "@refinedev/core";
import { IconBuildingStore, IconReceipt, IconSearch } from "@tabler/icons-react";
import { CommandPalette } from "mantine-blocks/refine";

const resources = [
  {
    name: "customers",
    show: "/customers/:id",
    meta: { label: "Customers", idPrefix: "cus_", title: "name", icon: <IconBuildingStore size="1em" /> },
  },
  {
    name: "invoices",
    show: "/invoices/:id",
    meta: { label: "Invoices", idPrefix: "inv_", title: "number", icon: <IconReceipt size="1em" /> },
  },
];

// Pasting cus_8f2KqL lists Acme Logistics, and picking it opens /customers/cus_8f2KqL
function App() {
  return (
    <Refine dataProvider={dataProvider} routerProvider={routerProvider} resources={resources}>
      <CommandPalette shortcut="mod+J">
        <Button variant="default" leftSection={<IconSearch size="1em" />}>
          Search
        </Button>
      </CommandPalette>
    </Refine>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
