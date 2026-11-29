import { Button, Code, Stack } from "@mantine/core";
import { isNotEmpty, useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { EntityOption } from "../../../shared/entitySearch";
import { EntitySelect } from "../EntitySelect";

const code = `
import { Button, Code, Stack } from "@mantine/core";
import { isNotEmpty, useForm } from "@mantine/form";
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
  const [submitted, setSubmitted] = useState<string>();

  const form = useForm({
    mode: "uncontrolled",
    initialValues: { customer: null as EntityOption | null },
    validate: { customer: isNotEmpty("Choose a customer") },
  });

  return (
    <form onSubmit={form.onSubmit((values) => setSubmitted(values.customer?.id))}>
      <Stack>
        <EntitySelect
          label="Customer"
          search={searchCustomers}
          key={form.key("customer")}
          {...form.getInputProps("customer")}
        />
        <Button type="submit">Save</Button>
        {submitted && <Code>{submitted}</Code>}
      </Stack>
    </form>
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
	const [submitted, setSubmitted] = useState<string>();

	const form = useForm({
		mode: "uncontrolled",
		initialValues: { customer: null as EntityOption | null },
		validate: { customer: isNotEmpty("Choose a customer") },
	});

	return (
		<form onSubmit={form.onSubmit((values) => setSubmitted(values.customer?.id))}>
			<Stack>
				<EntitySelect
					label="Customer"
					search={searchCustomers}
					key={form.key("customer")}
					{...form.getInputProps("customer")}
				/>
				<Button type="submit">Save</Button>
				{submitted && <Code>{submitted}</Code>}
			</Stack>
		</form>
	);
}

export const withForm: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
