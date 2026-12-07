import { Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { defineResource, type ResourceData, ResourceProvider } from "../../../shared/resources";
import { ResourceLink } from "../ResourceLink";

const records: Record<string, { id: string; name?: string; number?: string }[]> = {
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

const dataOf = (resource: string): ResourceData<{ id: string; name?: string; number?: string }> => ({
	get: async (ids) => {
		await wait(600);
		return (records[resource] ?? []).filter((record) => ids.includes(record.id));
	},
});

const resources = [
	defineResource({
		name: "customers",
		idPattern: "cus_",
		title: "name",
		show: (id) => `#customers/${id}`,
		data: dataOf("customers"),
	}),
	defineResource({
		name: "invoices",
		idPattern: "inv_",
		title: "number",
		show: (id) => `#invoices/${id}`,
		data: dataOf("invoices"),
	}),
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
		<ResourceProvider resources={resources}>
			<Payments />
		</ResourceProvider>
	);
}

const code = `
import { Stack, Text } from "@mantine/core";
import { BlocksProvider, defineResource, ResourceLink } from "mantine-blocks";

const customers = defineResource({
  name: "customers",
  idPattern: "cus_",
  title: "name",
  show: (id) => \`/customers/\${id}\`,
  data: { get: (ids) => api.customers.byIds(ids) },
});

const invoices = defineResource({
  name: "invoices",
  idPattern: "inv_",
  title: "number",
  show: (id) => \`/invoices/\${id}\`,
  data: { get: (ids) => api.invoices.byIds(ids) },
});

function App() {
  return (
    <BlocksProvider resources={[customers, invoices]}>
      <Payments />
    </BlocksProvider>
  );
}

// Six links, two requests: one get for customers, one for invoices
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
