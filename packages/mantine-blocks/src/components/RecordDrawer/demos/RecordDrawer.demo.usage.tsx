import { Anchor, DataList, Table } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { MoneyText } from "../../MoneyText/MoneyText";
import { RecordDrawer } from "../RecordDrawer";

const code = `
import { Anchor, DataList, Table } from "@mantine/core";
import { MoneyText, RecordDrawer } from "mantine-blocks";
import { useState } from "react";

const customers = [
  { id: "cus_1042", name: "Northwind Traders", plan: "Business", mrr: 124000, owner: "Ada Moreau" },
  { id: "cus_1043", name: "Blue Harbor Studio", plan: "Starter", mrr: 8650, owner: "Bilal Haddad" },
  { id: "cus_1044", name: "Kestrel Analytics", plan: "Business", mrr: 41200, owner: "Chen Wei" },
];

function Demo() {
  const [index, setIndex] = useState<number | null>(null);
  const customer = index === null ? undefined : customers[index];

  return (
    <>
      <Table>
        <Table.Tbody>
          {customers.map((row, rowIndex) => (
            <Table.Tr key={row.id}>
              <Table.Td>
                <Anchor component="button" size="sm" onClick={() => setIndex(rowIndex)}>
                  {row.name}
                </Anchor>
              </Table.Td>
              <Table.Td>{row.plan}</Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>

      <RecordDrawer
        opened={customer !== undefined}
        onClose={() => setIndex(null)}
        title={customer?.name}
        recordPosition={index === null ? undefined : { index, total: customers.length }}
        onPrevious={() => setIndex((current) => (current ?? 0) - 1)}
        onNext={() => setIndex((current) => (current ?? 0) + 1)}
      >
        {customer && (
          <DataList>
            <DataList.Item>
              <DataList.ItemLabel>Plan</DataList.ItemLabel>
              <DataList.ItemValue>{customer.plan}</DataList.ItemValue>
            </DataList.Item>
            <DataList.Item>
              <DataList.ItemLabel>MRR</DataList.ItemLabel>
              <DataList.ItemValue>
                <MoneyText value={customer.mrr} currency="EUR" />
              </DataList.ItemValue>
            </DataList.Item>
            <DataList.Item>
              <DataList.ItemLabel>Owner</DataList.ItemLabel>
              <DataList.ItemValue>{customer.owner}</DataList.ItemValue>
            </DataList.Item>
          </DataList>
        )}
      </RecordDrawer>
    </>
  );
}
`;

const customers = [
	{ id: "cus_1042", name: "Northwind Traders", plan: "Business", mrr: 124000, owner: "Ada Moreau" },
	{ id: "cus_1043", name: "Blue Harbor Studio", plan: "Starter", mrr: 8650, owner: "Bilal Haddad" },
	{ id: "cus_1044", name: "Kestrel Analytics", plan: "Business", mrr: 41200, owner: "Chen Wei" },
];

function Demo() {
	const [index, setIndex] = useState<number | null>(null);
	const customer = index === null ? undefined : customers[index];

	return (
		<>
			<Table>
				<Table.Tbody>
					{customers.map((row, rowIndex) => (
						<Table.Tr key={row.id}>
							<Table.Td>
								<Anchor component="button" size="sm" onClick={() => setIndex(rowIndex)}>
									{row.name}
								</Anchor>
							</Table.Td>
							<Table.Td>{row.plan}</Table.Td>
						</Table.Tr>
					))}
				</Table.Tbody>
			</Table>

			<RecordDrawer
				opened={customer !== undefined}
				onClose={() => setIndex(null)}
				title={customer?.name}
				recordPosition={index === null ? undefined : { index, total: customers.length }}
				onPrevious={() => setIndex((current) => (current ?? 0) - 1)}
				onNext={() => setIndex((current) => (current ?? 0) + 1)}
			>
				{customer && (
					<DataList>
						<DataList.Item>
							<DataList.ItemLabel>Plan</DataList.ItemLabel>
							<DataList.ItemValue>{customer.plan}</DataList.ItemValue>
						</DataList.Item>
						<DataList.Item>
							<DataList.ItemLabel>MRR</DataList.ItemLabel>
							<DataList.ItemValue>
								<MoneyText value={customer.mrr} currency="EUR" />
							</DataList.ItemValue>
						</DataList.Item>
						<DataList.Item>
							<DataList.ItemLabel>Owner</DataList.ItemLabel>
							<DataList.ItemValue>{customer.owner}</DataList.ItemValue>
						</DataList.Item>
					</DataList>
				)}
			</RecordDrawer>
		</>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
