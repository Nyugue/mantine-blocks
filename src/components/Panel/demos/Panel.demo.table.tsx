import { Button, Card, Table } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { DateText } from "../../DateText/DateText";
import { MoneyText } from "../../MoneyText/MoneyText";
import { Panel } from "../Panel";

const code = `
import { Button, Card, Table } from "@mantine/core";
import { DateText, MoneyText, Panel } from "mantine-blocks";

const payouts = [
  { id: "po_3", arrives: "2026-11-27", amount: 421040 },
  { id: "po_2", arrives: "2026-11-20", amount: 387500 },
  { id: "po_1", arrives: "2026-11-13", amount: 512075 },
];

function Demo() {
  return (
    <Panel title="Payouts" actions={<Button variant="default" size="xs">Export</Button>}>
      <Card.Section withBorder>
        <Table horizontalSpacing="md">
          <Table.Tbody>
            {payouts.map((payout) => (
              <Table.Tr key={payout.id}>
                <Table.Td>
                  <DateText value={payout.arrives} />
                </Table.Td>
                <Table.Td ta="end">
                  <MoneyText amount={payout.amount} />
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Card.Section>
    </Panel>
  );
}
`;

const payouts = [
	{ id: "po_3", arrives: "2026-11-27", amount: 421040 },
	{ id: "po_2", arrives: "2026-11-20", amount: 387500 },
	{ id: "po_1", arrives: "2026-11-13", amount: 512075 },
];

function Demo() {
	return (
		<Panel
			title="Payouts"
			actions={
				<Button variant="default" size="xs">
					Export
				</Button>
			}
		>
			<Card.Section withBorder>
				<Table horizontalSpacing="md">
					<Table.Tbody>
						{payouts.map((payout) => (
							<Table.Tr key={payout.id}>
								<Table.Td>
									<DateText value={payout.arrives} />
								</Table.Td>
								<Table.Td ta="end">
									<MoneyText amount={payout.amount} />
								</Table.Td>
							</Table.Tr>
						))}
					</Table.Tbody>
				</Table>
			</Card.Section>
		</Panel>
	);
}

export const table: MantineDemo = { type: "code", component: Demo, code, maxWidth: 480 };
