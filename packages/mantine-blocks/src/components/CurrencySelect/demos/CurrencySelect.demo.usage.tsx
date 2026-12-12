import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { CurrencySelect } from "../CurrencySelect";

const code = `
import { Code, Stack } from "@mantine/core";
import { useState } from "react";
import { CurrencySelect } from "mantine-blocks";

function Demo() {
  const [currency, setCurrency] = useState<string | null>("EUR");

  return (
    <Stack>
      <CurrencySelect label="Currency" value={currency} onChange={setCurrency} pinned={["EUR", "USD", "GBP"]} />
      <Code>{JSON.stringify(currency)}</Code>
    </Stack>
  );
}
`;

function Demo() {
	const [currency, setCurrency] = useState<string | null>("EUR");

	return (
		<Stack>
			<CurrencySelect label="Currency" value={currency} onChange={setCurrency} pinned={["EUR", "USD", "GBP"]} />
			<Code>{JSON.stringify(currency)}</Code>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
