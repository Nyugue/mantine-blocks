import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { isValidSiren } from "../../../core/identifiers";
import { SirenInput } from "../SirenInput";

const code = `
import { Code, Stack } from "@mantine/core";
import { useState } from "react";
import { SirenInput } from "mantine-blocks";
import { isValidSiren } from "mantine-blocks/core";

function Demo() {
  const [siren, setSiren] = useState("123456782");

  return (
    <Stack>
      <SirenInput label="SIREN" value={siren} onChange={setSiren} />
      <Code>{JSON.stringify({ siren, valid: isValidSiren(siren) })}</Code>
    </Stack>
  );
}
`;

function Demo() {
	const [siren, setSiren] = useState("123456782");

	return (
		<Stack>
			<SirenInput label="SIREN" value={siren} onChange={setSiren} />
			<Code>{JSON.stringify({ siren, valid: isValidSiren(siren) })}</Code>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
