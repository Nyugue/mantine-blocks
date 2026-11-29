import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { AddressInput, type AddressSuggestion, type AddressValue } from "../AddressInput";

const code = `
import { Code, Stack } from "@mantine/core";
import { useState } from "react";
import { AddressInput, type AddressSuggestion, type AddressValue } from "mantine-blocks";

const addresses: AddressValue[] = [
  { line1: "12 rue des Acacias", line2: "", postalCode: "69003", city: "Lyon", country: "FR" },
  { line1: "4 place des Tanneurs", line2: "", postalCode: "67000", city: "Strasbourg", country: "FR" },
  { line1: "27 quai des Chartrons", line2: "", postalCode: "33000", city: "Bordeaux", country: "FR" },
];

// Stands in for an address provider
async function searchAddresses(query: string): Promise<AddressSuggestion[]> {
  return addresses
    .filter((address) => address.line1.toLowerCase().includes(query.toLowerCase()))
    .map((address) => ({ label: \`\${address.line1}, \${address.postalCode} \${address.city}\`, address }));
}

function Demo() {
  const [address, setAddress] = useState<AddressValue>({
    line1: "",
    line2: "",
    postalCode: "",
    city: "",
    country: "FR",
  });

  return (
    <Stack>
      <AddressInput value={address} onChange={setAddress} onSearch={searchAddresses} />
      <Code block>{JSON.stringify(address, null, 2)}</Code>
    </Stack>
  );
}
`;

const addresses: AddressValue[] = [
	{ line1: "12 rue des Acacias", line2: "", postalCode: "69003", city: "Lyon", country: "FR" },
	{ line1: "4 place des Tanneurs", line2: "", postalCode: "67000", city: "Strasbourg", country: "FR" },
	{ line1: "27 quai des Chartrons", line2: "", postalCode: "33000", city: "Bordeaux", country: "FR" },
];

// Stands in for an address provider
async function searchAddresses(query: string): Promise<AddressSuggestion[]> {
	return addresses
		.filter((address) => address.line1.toLowerCase().includes(query.toLowerCase()))
		.map((address) => ({ label: `${address.line1}, ${address.postalCode} ${address.city}`, address }));
}

function Demo() {
	const [address, setAddress] = useState<AddressValue>({
		line1: "",
		line2: "",
		postalCode: "",
		city: "",
		country: "FR",
	});

	return (
		<Stack>
			<AddressInput value={address} onChange={setAddress} onSearch={searchAddresses} />
			<Code block>{JSON.stringify(address, null, 2)}</Code>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 420 };
