import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { CountrySelect } from "../CountrySelect";

const code = `
import { Code, Stack } from "@mantine/core";
import { useState } from "react";
import { CountrySelect } from "mantine-blocks";

function Demo() {
  const [country, setCountry] = useState<string | null>("FR");

  return (
    <Stack>
      <CountrySelect label="Country" value={country} onChange={setCountry} pinned={["FR", "DE", "GB", "US"]} withFlags />
      <Code>{JSON.stringify(country)}</Code>
    </Stack>
  );
}
`;

function Demo() {
	const [country, setCountry] = useState<string | null>("FR");

	return (
		<Stack>
			<CountrySelect
				label="Country"
				value={country}
				onChange={setCountry}
				pinned={["FR", "DE", "GB", "US"]}
				withFlags
			/>
			<Code>{JSON.stringify(country)}</Code>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
