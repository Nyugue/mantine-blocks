import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { FieldInput } from "mantine-blocks";
import { useState } from "react";

const code = `
import { Code, Stack } from "@mantine/core";
import { FieldInput } from "mantine-blocks";
import { useState } from "react";

const members = [
  { value: "usr_1", label: "Ada Moreau" },
  { value: "usr_2", label: "Bruno Silva" },
  { value: "usr_3", label: "Chen Wei" },
];

function Demo() {
  const [value, setValue] = useState<unknown>(["usr_1", "usr_3"]);

  return (
    <Stack>
      <FieldInput type="multirelation" label="Reviewers" options={members} value={value} onChange={setValue} />
      <Code>{JSON.stringify(value)}</Code>
    </Stack>
  );
}
`;

const members = [
	{ value: "usr_1", label: "Ada Moreau" },
	{ value: "usr_2", label: "Bruno Silva" },
	{ value: "usr_3", label: "Chen Wei" },
];

function Demo() {
	const [value, setValue] = useState<unknown>(["usr_1", "usr_3"]);

	return (
		<Stack>
			<FieldInput type="multirelation" label="Reviewers" options={members} value={value} onChange={setValue} />
			<Code>{JSON.stringify(value)}</Code>
		</Stack>
	);
}

export const input: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
