import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { isValidVatNumber } from "../../../core/identifiers";
import { VatNumberInput } from "../VatNumberInput";

const code = `
import { Code, Stack } from "@mantine/core";
import { useState } from "react";
import { VatNumberInput } from "mantine-blocks";
import { isValidVatNumber } from "mantine-blocks/core";

function Demo() {
  const [vatNumber, setVatNumber] = useState("FR11123456782");

  return (
    <Stack>
      <VatNumberInput label="VAT number" value={vatNumber} onChange={setVatNumber} />
      <Code>{JSON.stringify({ vatNumber, valid: isValidVatNumber(vatNumber) })}</Code>
    </Stack>
  );
}
`;

function Demo() {
	const [vatNumber, setVatNumber] = useState("FR11123456782");

	return (
		<Stack>
			<VatNumberInput label="VAT number" value={vatNumber} onChange={setVatNumber} />
			<Code>{JSON.stringify({ vatNumber, valid: isValidVatNumber(vatNumber) })}</Code>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
