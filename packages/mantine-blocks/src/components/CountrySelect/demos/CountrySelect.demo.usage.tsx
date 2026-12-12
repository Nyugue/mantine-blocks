import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { CountrySelect } from "../CountrySelect";

const code = `
import { useState } from "react";
import { CountrySelect } from "mantine-blocks";

function Demo() {
  const [country, setCountry] = useState<string | null>("FR");

  return (
    <CountrySelect
      label="Country"
      value={country}
      onChange={setCountry}
      pinned={["FR", "DE", "GB", "US"]}
      withFlags
    />
  );
}
`;

function Demo() {
	const [country, setCountry] = useState<string | null>("FR");

	return (
		<CountrySelect label="Country" value={country} onChange={setCountry} pinned={["FR", "DE", "GB", "US"]} withFlags />
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
