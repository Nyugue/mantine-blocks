import { Button, Group } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import type { Can } from "../../../shared/access";
import { ResourceProvider } from "../../../shared/resources";
import { ResourceGate } from "../ResourceGate";

const can: Can = async ({ action }) => {
	await new Promise((resolve) => setTimeout(resolve, 600));

	if (action === "refund") return { can: false, reason: "Only finance can refund invoices" };

	return action === "edit";
};

const noResources: never[] = [];

const code = `
import { Button, Group } from "@mantine/core";
import { BlocksProvider, ResourceGate } from "mantine-blocks";

const can = ({ action }) => {
  if (action === "refund") return { can: false, reason: "Only finance can refund invoices" };

  return action === "edit";
};

function Demo() {
  return (
    <BlocksProvider can={can}>
      <Group>
        <ResourceGate resource="invoices" action="edit">
          <Button>Edit</Button>
        </ResourceGate>

        <ResourceGate resource="invoices" action="refund">
          <Button>Refund</Button>
        </ResourceGate>

        <ResourceGate resource="invoices" action="delete">
          <Button>Delete</Button>
        </ResourceGate>
      </Group>
    </BlocksProvider>
  );
}
`;

function Demo() {
	return (
		<ResourceProvider resources={noResources} can={can}>
			<Group>
				<ResourceGate resource="invoices" action="edit">
					<Button>Edit</Button>
				</ResourceGate>

				<ResourceGate resource="invoices" action="refund">
					<Button>Refund</Button>
				</ResourceGate>

				<ResourceGate resource="invoices" action="delete">
					<Button>Delete</Button>
				</ResourceGate>
			</Group>
		</ResourceProvider>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, centered: true };
