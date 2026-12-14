import { Code, List, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { IconListCheck, IconWorld } from "@tabler/icons-react";
import { DevTools } from "../DevTools";

const code = `
import { Code, List, Text } from "@mantine/core";
import { IconListCheck, IconWorld } from "@tabler/icons-react";
import { DevTools } from "mantine-blocks";

function Demo() {
  return (
    <DevTools
      panels={[
        {
          label: "Background jobs",
          icon: <IconListCheck size={16} />,
          badge: 2,
          content: (
            <List size="sm">
              <List.Item>Export invoices: running</List.Item>
              <List.Item>Rebuild search index: running</List.Item>
              <List.Item>Send reminders: done</List.Item>
            </List>
          ),
        },
        {
          label: "Environment",
          icon: <IconWorld size={16} />,
          content: (
            <Text size="sm">
              API <Code>https://api.example.com</Code>, build <Code>4f2c9e1</Code>
            </Text>
          ),
        },
      ]}
    />
  );
}
`;

function Demo() {
	return (
		<DevTools
			panels={[
				{
					label: "Background jobs",
					icon: <IconListCheck size={16} />,
					badge: 2,
					content: (
						<List size="sm">
							<List.Item>Export invoices: running</List.Item>
							<List.Item>Rebuild search index: running</List.Item>
							<List.Item>Send reminders: done</List.Item>
						</List>
					),
				},
				{
					label: "Environment",
					icon: <IconWorld size={16} />,
					content: (
						<Text size="sm">
							API <Code>https://api.example.com</Code>, build <Code>4f2c9e1</Code>
						</Text>
					),
				},
			]}
		/>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
