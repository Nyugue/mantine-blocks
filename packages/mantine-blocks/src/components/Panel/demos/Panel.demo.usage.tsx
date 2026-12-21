import { Button, Group, Select } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { Panel, type PanelProps } from "../Panel";

const code = `
import { Button, Group, Select } from "@mantine/core";
import { Panel } from "mantine-blocks";

function Demo() {
  return (
    <Panel{{props}}>
      <Select label="Payment due" data={["On receipt", "15 days", "30 days", "45 days"]} defaultValue="30 days" />

      <Panel.Footer>
        <Group justify="flex-end">
          <Button variant="filled">Save</Button>
        </Group>
      </Panel.Footer>
    </Panel>
  );
}
`;

function Demo(props: Partial<PanelProps>) {
	return (
		<Panel title="Payment terms" {...props}>
			<Select label="Payment due" data={["On receipt", "15 days", "30 days", "45 days"]} defaultValue="30 days" />

			<Panel.Footer>
				<Group justify="flex-end">
					<Button variant="filled">Save</Button>
				</Group>
			</Panel.Footer>
		</Panel>
	);
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	maxWidth: 480,
	controls: [
		{ prop: "title", type: "string", initialValue: "Payment terms", libraryValue: null },
		{ prop: "description", type: "string", initialValue: "Applies to new invoices.", libraryValue: null },
		{ prop: "withBorder", type: "boolean", initialValue: true, libraryValue: true },
	],
};
