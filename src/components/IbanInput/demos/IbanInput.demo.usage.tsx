import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { isValidIban } from "../../../core/identifiers";
import { IbanInput } from "../IbanInput";

const code = `
import { Code, Stack } from "@mantine/core";
import { useState } from "react";
import { IbanInput } from "mantine-blocks";
import { isValidIban } from "mantine-blocks/core";

function Demo() {
  const [iban, setIban] = useState("FR7630006000011234567890189");

  return (
    <Stack>
      <IbanInput label="IBAN" value={iban} onChange={setIban} />
      <Code block>{JSON.stringify({ iban, valid: isValidIban(iban) })}</Code>
    </Stack>
  );
}
`;

function Demo() {
	const [iban, setIban] = useState("FR7630006000011234567890189");

	return (
		<Stack>
			<IbanInput label="IBAN" value={iban} onChange={setIban} />
			<Code block>{JSON.stringify({ iban, valid: isValidIban(iban) })}</Code>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
