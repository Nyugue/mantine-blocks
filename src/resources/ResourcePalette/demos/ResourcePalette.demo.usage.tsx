import { Button, Group, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { IconBuildingStore, IconReceipt, IconReceiptRefund, IconSearch } from "@tabler/icons-react";
import { CopyableText } from "../../../components/CopyableText/CopyableText";
import { defineResource, type ResourceData, ResourceProvider } from "../../../shared/resources";
import { ResourcePalette } from "../ResourcePalette";

const records: Record<string, { id: string; name?: string; number?: string }[]> = {
	customers: [
		{ id: "cus_8f2KqL", name: "Acme Logistics" },
		{ id: "cus_3nT7wB", name: "Orbit Labs" },
	],
	invoices: [
		{ id: "1042", number: "Invoice 1042" },
		{ id: "1043", number: "Invoice 1043" },
	],
	creditNotes: [{ id: "1042", number: "Credit note 1042" }],
};

const dataOf = (resource: string): ResourceData<{ id: string; name?: string; number?: string }> => ({
	get: async (ids) => {
		await new Promise((resolve) => setTimeout(resolve, 300));
		return (records[resource] ?? []).filter((record) => ids.includes(record.id));
	},
});

const resources = [
	defineResource({
		name: "customers",
		label: "Customers",
		icon: <IconBuildingStore size="1em" />,
		idPattern: "cus_",
		title: "name",
		show: (id) => `#customers/${id}`,
		data: dataOf("customers"),
	}),
	defineResource({
		name: "invoices",
		label: "Invoices",
		icon: <IconReceipt size="1em" />,
		idPattern: /^\d+$/,
		title: "number",
		show: (id) => `#invoices/${id}`,
		data: dataOf("invoices"),
	}),
	defineResource({
		name: "creditNotes",
		label: "Credit notes",
		icon: <IconReceiptRefund size="1em" />,
		idPattern: /^\d+$/,
		title: "number",
		show: (id) => `#credit-notes/${id}`,
		data: dataOf("creditNotes"),
	}),
];

function Demo() {
	return (
		<ResourceProvider resources={resources}>
			<Group justify="space-between">
				<ResourcePalette shortcut="mod+J">
					<Button variant="default" leftSection={<IconSearch size="1em" />}>
						Search
					</Button>
				</ResourcePalette>
				<Group gap="xs">
					<Text size="sm" c="dimmed">
						Paste an id:
					</Text>
					<CopyableText value="cus_8f2KqL" monospace />
					<CopyableText value="1042" monospace />
				</Group>
			</Group>
		</ResourceProvider>
	);
}

const code = `
import { Button } from "@mantine/core";
import { IconBuildingStore, IconReceipt, IconReceiptRefund, IconSearch } from "@tabler/icons-react";
import { BlocksProvider, ResourcePalette, defineResource } from "mantine-blocks";

const customers = defineResource({
  name: "customers",
  label: "Customers",
  icon: <IconBuildingStore size="1em" />,
  idPattern: "cus_",
  title: "name",
  show: (id) => \`/customers/\${id}\`,
  data: { get: (ids) => api.customers.byIds(ids) },
});

const invoices = defineResource({
  name: "invoices",
  label: "Invoices",
  icon: <IconReceipt size="1em" />,
  idPattern: /^\\d+$/,
  title: "number",
  show: (id) => \`/invoices/\${id}\`,
  data: { get: (ids) => api.invoices.byIds(ids) },
});

const creditNotes = defineResource({
  name: "creditNotes",
  label: "Credit notes",
  icon: <IconReceiptRefund size="1em" />,
  idPattern: /^\\d+$/,
  title: "number",
  show: (id) => \`/credit-notes/\${id}\`,
  data: { get: (ids) => api.creditNotes.byIds(ids) },
});

// Pasting 1042 lists the invoice and the credit note, and picking one opens its page
function App() {
  return (
    <BlocksProvider resources={[customers, invoices, creditNotes]}>
      <ResourcePalette shortcut="mod+J">
        <Button variant="default" leftSection={<IconSearch size="1em" />}>
          Search
        </Button>
      </ResourcePalette>
    </BlocksProvider>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
