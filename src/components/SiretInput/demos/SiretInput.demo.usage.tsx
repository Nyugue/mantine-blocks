import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { isValidSiret } from "../../../core/identifiers";
import { SiretInput } from "../SiretInput";

const code = `
import { Code, Stack } from "@mantine/core";
import { useState } from "react";
import { SiretInput } from "mantine-blocks";
import { isValidSiret } from "mantine-blocks/core";

function Demo() {
  const [siret, setSiret] = useState("12345678200010");

  return (
    <Stack>
      <SiretInput label="SIRET" value={siret} onChange={setSiret} />
      <Code>{JSON.stringify({ siret, valid: isValidSiret(siret) })}</Code>
    </Stack>
  );
}
`;

function Demo() {
	const [siret, setSiret] = useState("12345678200010");

	return (
		<Stack>
			<SiretInput label="SIRET" value={siret} onChange={setSiret} />
			<Code>{JSON.stringify({ siret, valid: isValidSiret(siret) })}</Code>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
