import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { EntityOption } from "../../../shared/entitySearch";
import { EntitySelect } from "../EntitySelect";

const code = `
import { Code, Stack } from "@mantine/core";
import { useState } from "react";
import { type EntityOption, EntitySelect } from "mantine-blocks";

const customers: EntityOption[] = [
  { id: "cus_8f2KqL", name: "Acme Logistics", description: "cus_8f2KqL · Paris" },
  { id: "cus_3Hn7Wd", name: "Bluebird Studio", description: "cus_3Hn7Wd · Boston" },
  { id: "cus_5Tz1Pc", name: "Orbit Foods", description: "cus_5Tz1Pc · Lyon" },
  { id: "cus_1Qa9Ds", name: "Kestrel Labs", description: "cus_1Qa9Ds · Lisbon" },
  { id: "cus_6Re4Ef", name: "Juniper Health", description: "cus_6Re4Ef · Berlin" },
];

// Stands in for your API
const searchCustomers = (query: string) =>
  new Promise<EntityOption[]>((resolve) =>
    setTimeout(() => {
      const text = query.toLowerCase();
      resolve(customers.filter((customer) => \`\${customer.name} \${customer.id}\`.toLowerCase().includes(text)));
    }, 300),
  );

function Demo() {
  const [customer, setCustomer] = useState<EntityOption | null>(null);

  return (
    <Stack>
      <EntitySelect
        label="Customer"
        placeholder="Search name or ID"
        value={customer}
        onChange={setCustomer}
        search={searchCustomers}
        recents={customers.slice(0, 3)}
        onCreate={(name) => setCustomer({ id: "new", name })}
      />
      <Code>{JSON.stringify(customer && { id: customer.id, name: customer.name })}</Code>
    </Stack>
  );
}
`;

const customers: EntityOption[] = [
	{ id: "cus_8f2KqL", name: "Acme Logistics", description: "cus_8f2KqL · Paris" },
	{ id: "cus_3Hn7Wd", name: "Bluebird Studio", description: "cus_3Hn7Wd · Boston" },
	{ id: "cus_5Tz1Pc", name: "Orbit Foods", description: "cus_5Tz1Pc · Lyon" },
	{ id: "cus_1Qa9Ds", name: "Kestrel Labs", description: "cus_1Qa9Ds · Lisbon" },
	{ id: "cus_6Re4Ef", name: "Juniper Health", description: "cus_6Re4Ef · Berlin" },
];

// Stands in for your API
const searchCustomers = (query: string) =>
	new Promise<EntityOption[]>((resolve) =>
		setTimeout(() => {
			const text = query.toLowerCase();

			resolve(customers.filter((customer) => `${customer.name} ${customer.id}`.toLowerCase().includes(text)));
		}, 300),
	);

function Demo() {
	const [customer, setCustomer] = useState<EntityOption | null>(null);

	return (
		<Stack>
			<EntitySelect
				label="Customer"
				placeholder="Search name or ID"
				value={customer}
				onChange={setCustomer}
				search={searchCustomers}
				recents={customers.slice(0, 3)}
				onCreate={(name) => setCustomer({ id: "new", name })}
			/>
			<Code>{JSON.stringify(customer && { id: customer.id, name: customer.name })}</Code>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
