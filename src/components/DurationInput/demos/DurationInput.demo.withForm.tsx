import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { DurationInput } from "../DurationInput";

const code = `
import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { DurationInput } from "mantine-blocks";

function Demo() {
  const [submitted, setSubmitted] = useState<{ escalateAfter: number | null }>();

  const form = useForm({
    mode: "uncontrolled",
    initialValues: { escalateAfter: null as number | null },
    validate: { escalateAfter: (value) => (value ? null : "Enter a delay") },
  });

  return (
    <form onSubmit={form.onSubmit(setSubmitted)}>
      <Stack>
        <DurationInput
          label="Escalate after"
          key={form.key("escalateAfter")}
          {...form.getInputProps("escalateAfter")}
        />
        <Button type="submit">Save</Button>
        {submitted && <Code>{JSON.stringify(submitted)}</Code>}
      </Stack>
    </form>
  );
}
`;

function Demo() {
	const [submitted, setSubmitted] = useState<{ escalateAfter: number | null }>();

	const form = useForm({
		mode: "uncontrolled",
		initialValues: { escalateAfter: null as number | null },
		validate: { escalateAfter: (value) => (value ? null : "Enter a delay") },
	});

	return (
		<form onSubmit={form.onSubmit(setSubmitted)}>
			<Stack>
				<DurationInput
					label="Escalate after"
					key={form.key("escalateAfter")}
					{...form.getInputProps("escalateAfter")}
				/>
				<Button type="submit">Save</Button>
				{submitted && <Code>{JSON.stringify(submitted)}</Code>}
			</Stack>
		</form>
	);
}

export const withForm: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
