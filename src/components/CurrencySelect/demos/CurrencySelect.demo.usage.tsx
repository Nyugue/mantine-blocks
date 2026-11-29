import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { CurrencySelect } from "../CurrencySelect";

const code = `
import { useState } from "react";
import { CurrencySelect } from "mantine-blocks";

function Demo() {
  const [currency, setCurrency] = useState<string | null>("EUR");

  return <CurrencySelect label="Currency" value={currency} onChange={setCurrency} pinned={["EUR", "USD", "GBP"]} />;
}
`;

function Demo() {
	const [currency, setCurrency] = useState<string | null>("EUR");

	return <CurrencySelect label="Currency" value={currency} onChange={setCurrency} pinned={["EUR", "USD", "GBP"]} />;
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
