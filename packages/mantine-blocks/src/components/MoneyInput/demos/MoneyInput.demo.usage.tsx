import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { MoneyInput } from "../MoneyInput";

const code = `
import { Code, Stack } from "@mantine/core";
import { useState } from "react";
import { MoneyInput } from "mantine-blocks";

function Demo() {
  const [amount, setAmount] = useState<number | null>(125000);
  const [currency, setCurrency] = useState("EUR");

  return (
    <Stack>
      <MoneyInput
        label="Amount"
        value={amount}
        onChange={setAmount}
        currency={currency}
        onCurrencyChange={setCurrency}
      />
      <Code>{JSON.stringify({ amount, currency })}</Code>
    </Stack>
  );
}
`;

function Demo() {
	const [amount, setAmount] = useState<number | null>(125000);
	const [currency, setCurrency] = useState("EUR");

	return (
		<Stack>
			<MoneyInput
				label="Amount"
				value={amount}
				onChange={setAmount}
				currency={currency}
				onCurrencyChange={setCurrency}
			/>
			<Code>{JSON.stringify({ amount, currency })}</Code>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
