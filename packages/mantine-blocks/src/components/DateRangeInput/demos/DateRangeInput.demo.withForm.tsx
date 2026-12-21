import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { DateRange } from "../../../core/dateRange";
import { DateRangeInput } from "../DateRangeInput";

const code = `
import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { type DateRange, DateRangeInput } from "mantine-blocks";

function Demo() {
  const [submitted, setSubmitted] = useState<{ period: DateRange | null }>();

  const form = useForm({
    initialValues: { period: null as DateRange | null },
    validate: { period: (value) => (value ? null : "Choose a period") },
  });

  return (
    <form onSubmit={form.onSubmit(setSubmitted)}>
      <Stack>
        <DateRangeInput
          label="Period"
          placeholder="Pick a period"
          {...form.getInputProps("period")}
        />
        <Button variant="filled" type="submit">Save</Button>
        {submitted && <Code>{JSON.stringify(submitted)}</Code>}
      </Stack>
    </form>
  );
}
`;

function Demo() {
	const [submitted, setSubmitted] = useState<{ period: DateRange | null }>();
	const form = useForm({
		initialValues: { period: null as DateRange | null },
		validate: { period: (value) => (value ? null : "Choose a period") },
	});

	return (
		<form onSubmit={form.onSubmit(setSubmitted)}>
			<Stack>
				<DateRangeInput label="Period" placeholder="Pick a period" {...form.getInputProps("period")} />
				<Button variant="filled" type="submit">
					Save
				</Button>
				{submitted && <Code>{JSON.stringify(submitted)}</Code>}
			</Stack>
		</form>
	);
}

export const withForm: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
