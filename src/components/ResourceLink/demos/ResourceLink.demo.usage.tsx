import { Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { type BaseRecord, type DataProvider, Refine } from "@refinedev/core";
import { ResourceLink } from "../ResourceLink";

const records: Record<string, BaseRecord[]> = {
	customers: [
		{ id: "cus_8f2KqL", name: "Acme Logistics" },
		{ id: "cus_3nT7wB", name: "Orbit Labs" },
		{ id: "cus_9hV4sD", name: "Cedar Foods" },
	],
	invoices: [
		{ id: "inv_Q4xP9z", number: "INV-1042" },
		{ id: "inv_W7mR2c", number: "INV-1043" },
		{ id: "inv_B5nK8t", number: "INV-1044" },
	],
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const dataProvider = {
	getOne: async ({ resource, id }) => ({ data: records[resource]?.find((record) => record.id === id) ?? { id } }),
	getMany: async ({ resource, ids }) => {
		await wait(600);
		return { data: (records[resource] ?? []).filter((record) => ids.includes(record.id ?? "")) };
	},
} as DataProvider;

const resources = [
	{ name: "customers", show: "#customers/:id", meta: { idPrefix: "cus_", title: "name" } },
	{ name: "invoices", show: "#invoices/:id", meta: { idPrefix: "inv_", title: "number" } },
];

function Payments() {
	return (
		<Stack gap="xs">
			<Text size="sm">
				<ResourceLink id="cus_8f2KqL" /> paid <ResourceLink id="inv_Q4xP9z" />
			</Text>
			<Text size="sm">
				<ResourceLink id="cus_3nT7wB" /> paid <ResourceLink id="inv_W7mR2c" />
			</Text>
			<Text size="sm">
				<ResourceLink id="cus_9hV4sD" /> is late on <ResourceLink id="inv_B5nK8t" />
			</Text>
		</Stack>
	);
}

function Demo() {
	return (
		<Refine dataProvider={dataProvider} resources={resources} options={{ disableTelemetry: true }}>
			<Payments />
		</Refine>
	);
}

const code = `
import { Stack, Text } from "@mantine/core";
import { Refine } from "@refinedev/core";
import { ResourceLink } from "mantine-blocks/refine";

const resources = [
  { name: "customers", show: "/customers/:id", meta: { idPrefix: "cus_", title: "name" } },
  { name: "invoices", show: "/invoices/:id", meta: { idPrefix: "inv_", title: "number" } },
];

function App() {
  return (
    <Refine dataProvider={dataProvider} resources={resources}>
      <Payments />
    </Refine>
  );
}

// Six links, two requests: one getMany for customers, one for invoices
function Payments() {
  return (
    <Stack gap="xs">
      <Text size="sm">
        <ResourceLink id="cus_8f2KqL" /> paid <ResourceLink id="inv_Q4xP9z" />
      </Text>
      <Text size="sm">
        <ResourceLink id="cus_3nT7wB" /> paid <ResourceLink id="inv_W7mR2c" />
      </Text>
      <Text size="sm">
        <ResourceLink id="cus_9hV4sD" /> is late on <ResourceLink id="inv_B5nK8t" />
      </Text>
    </Stack>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code, centered: true };
