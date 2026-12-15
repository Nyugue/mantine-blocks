import { Button, Group, Paper, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { useShortcut, useShortcutScope } from "../../../hooks/useShortcut";
import { ShortcutsDialog } from "../ShortcutsDialog";

const code = `
import { Button, Group, Paper, Stack, Text } from "@mantine/core";
import { ShortcutsDialog, useShortcut, useShortcutScope } from "mantine-blocks";
import { useState } from "react";

const payments = [
  { id: "pay_1", customer: "Northwind Traders", amount: "€1,240.00" },
  { id: "pay_2", customer: "Blue Harbor Studio", amount: "€86.50" },
  { id: "pay_3", customer: "Kestrel Analytics", amount: "€412.00" },
  { id: "pay_4", customer: "Maple & Pine", amount: "€39.00" },
];

function FailedPayments({ withAmounts }: { withAmounts: boolean }) {
  const [selected, setSelected] = useState(0);
  const [retried, setRetried] = useState<number[]>([]);

  const move = (step: number) =>
    setSelected((current) => Math.min(Math.max(current + step, 0), payments.length - 1));
  const failed = (amount: string) => (withAmounts ? amount : "Failed");

  const onKeyDown = useShortcutScope(
    [
      { keys: ["j", "ArrowDown"], description: "Next payment", handler: () => move(1) },
      { keys: ["k", "ArrowUp"], description: "Previous payment", handler: () => move(-1) },
      { keys: "r", description: "Retry payment", handler: () => setRetried((rows) => [...rows, selected]) },
    ],
    { group: "Failed payments" },
  );

  return (
    <Paper withBorder p="xs" tabIndex={0} aria-label="Failed payments" onKeyDown={onKeyDown}>
      {payments.map((payment, index) => (
        <Group
          key={payment.id}
          justify="space-between"
          px="sm"
          py="xs"
          bdrs="sm"
          bg={index === selected ? "var(--mantine-color-default-hover)" : undefined}
        >
          <Text size="sm">{payment.customer}</Text>
          <Text size="sm" c={retried.includes(index) ? "success" : "dimmed"}>
            {retried.includes(index) ? "Retrying" : failed(payment.amount)}
          </Text>
        </Group>
      ))}
    </Paper>
  );
}

function Demo() {
  const [withAmounts, setWithAmounts] = useState(true);

  useShortcut("a", () => setWithAmounts((current) => !current), { description: "Show or hide amounts" });

  return (
    <Stack>
      <Group justify="space-between">
        <Text size="sm" c="dimmed">
          Focus the list and press j, k or r. Press ? for every shortcut.
        </Text>
        <ShortcutsDialog>
          <Button variant="default" size="xs">
            Keyboard shortcuts
          </Button>
        </ShortcutsDialog>
      </Group>
      <FailedPayments withAmounts={withAmounts} />
    </Stack>
  );
}
`;

const payments = [
	{ id: "pay_1", customer: "Northwind Traders", amount: "€1,240.00" },
	{ id: "pay_2", customer: "Blue Harbor Studio", amount: "€86.50" },
	{ id: "pay_3", customer: "Kestrel Analytics", amount: "€412.00" },
	{ id: "pay_4", customer: "Maple & Pine", amount: "€39.00" },
];

function FailedPayments({ withAmounts }: { withAmounts: boolean }) {
	const [selected, setSelected] = useState(0);
	const [retried, setRetried] = useState<number[]>([]);

	const move = (step: number) => setSelected((current) => Math.min(Math.max(current + step, 0), payments.length - 1));
	const failed = (amount: string) => (withAmounts ? amount : "Failed");

	const onKeyDown = useShortcutScope(
		[
			{ keys: ["j", "ArrowDown"], description: "Next payment", handler: () => move(1) },
			{ keys: ["k", "ArrowUp"], description: "Previous payment", handler: () => move(-1) },
			{ keys: "r", description: "Retry payment", handler: () => setRetried((rows) => [...rows, selected]) },
		],
		{ group: "Failed payments" },
	);

	return (
		<Paper withBorder p="xs" tabIndex={0} aria-label="Failed payments" onKeyDown={onKeyDown}>
			{payments.map((payment, index) => (
				<Group
					key={payment.id}
					justify="space-between"
					px="sm"
					py="xs"
					bdrs="sm"
					bg={index === selected ? "var(--mantine-color-default-hover)" : undefined}
				>
					<Text size="sm">{payment.customer}</Text>
					<Text size="sm" c={retried.includes(index) ? "success" : "dimmed"}>
						{retried.includes(index) ? "Retrying" : failed(payment.amount)}
					</Text>
				</Group>
			))}
		</Paper>
	);
}

function Demo() {
	const [withAmounts, setWithAmounts] = useState(true);

	useShortcut("a", () => setWithAmounts((current) => !current), { description: "Show or hide amounts" });

	return (
		<Stack>
			<Group justify="space-between">
				<Text size="sm" c="dimmed">
					Focus the list and press j, k or r. Press ? for every shortcut.
				</Text>
				<ShortcutsDialog>
					<Button variant="default" size="xs">
						Keyboard shortcuts
					</Button>
				</ShortcutsDialog>
			</Group>
			<FailedPayments withAmounts={withAmounts} />
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
