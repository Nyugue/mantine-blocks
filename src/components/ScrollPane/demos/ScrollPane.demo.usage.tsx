import { Button, Group, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { MoneyText } from "../../MoneyText/MoneyText";
import { ScrollPane, type ScrollPaneProps } from "../ScrollPane";

const code = `
import { Button, Group, Text } from "@mantine/core";
import { MoneyText, ScrollPane } from "mantine-blocks";

const payments = [
  { customer: "Acme Logistics", amount: 124000 },
  { customer: "Nova Studio", amount: 38050 },
  // …
];

function Demo() {
  return (
    <ScrollPane
      h={280}
      actions={<Button variant="default" size="xs">Retry all</Button>}
      footer={
        <Group justify="space-between">
          <Text size="sm" c="dimmed">Total</Text>
          <MoneyText amount={payments.reduce((total, payment) => total + payment.amount, 0)} size="sm" fw={500} />
        </Group>
      }{{props}}
    >
      {payments.map((payment) => (
        <Group key={payment.customer} justify="space-between" px="md" py="xs">
          <Text size="sm">{payment.customer}</Text>
          <MoneyText amount={payment.amount} size="sm" />
        </Group>
      ))}
    </ScrollPane>
  );
}
`;

const payments = [
	{ customer: "Acme Logistics", amount: 124000 },
	{ customer: "Nova Studio", amount: 38050 },
	{ customer: "Orbit Foods", amount: 297500 },
	{ customer: "Kestrel Labs", amount: 61520 },
	{ customer: "Juniper Health", amount: 412000 },
	{ customer: "Atlas Freight", amount: 8990 },
	{ customer: "Lumen Analytics", amount: 153000 },
	{ customer: "Pine Street Bakery", amount: 21240 },
	{ customer: "Harbor Supply", amount: 76000 },
	{ customer: "Brightline Media", amount: 198000 },
];

function Demo(props: Partial<ScrollPaneProps>) {
	return (
		<ScrollPane
			h={280}
			actions={
				<Button variant="default" size="xs">
					Retry all
				</Button>
			}
			footer={
				<Group justify="space-between">
					<Text size="sm" c="dimmed">
						Total
					</Text>
					<MoneyText amount={payments.reduce((total, payment) => total + payment.amount, 0)} size="sm" fw={500} />
				</Group>
			}
			{...props}
		>
			{payments.map((payment) => (
				<Group key={payment.customer} justify="space-between" px="md" py="xs">
					<Text size="sm">{payment.customer}</Text>
					<MoneyText amount={payment.amount} size="sm" />
				</Group>
			))}
		</ScrollPane>
	);
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	maxWidth: 420,
	controls: [
		{ prop: "title", type: "string", initialValue: "Failed payments (10)", libraryValue: null },
		{ prop: "withBorder", type: "boolean", initialValue: true, libraryValue: true },
	],
};
