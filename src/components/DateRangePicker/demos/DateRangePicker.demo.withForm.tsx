import { Button, Code, Stack, Text } from "@mantine/core";
import { useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { DateRange } from "../../../core/dateRange";
import { DateRangePicker } from "../DateRangePicker";

const code = `
import { Button, Code, Stack, Text } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { DateRangePicker } from "mantine-blocks/dates";
import type { DateRange } from "mantine-blocks/core";

function Demo() {
  const [submitted, setSubmitted] = useState<{ period: DateRange | null }>();

  const form = useForm({
    mode: "uncontrolled",
    initialValues: { period: null as DateRange | null },
    validate: { period: (value) => (value ? null : "Choose a period") },
  });

  return (
    <form onSubmit={form.onSubmit(setSubmitted)}>
      <Stack>
        <DateRangePicker key={form.key("period")} {...form.getInputProps("period")} />
        {form.errors.period && (
          <Text c="danger" size="sm">
            {form.errors.period}
          </Text>
        )}
        <Button type="submit">Save</Button>
        {submitted && <Code>{JSON.stringify(submitted)}</Code>}
      </Stack>
    </form>
  );
}
`;

function Demo() {
	const [submitted, setSubmitted] = useState<{ period: DateRange | null }>();

	const form = useForm({
		mode: "uncontrolled",
		initialValues: { period: null as DateRange | null },
		validate: { period: (value) => (value ? null : "Choose a period") },
	});

	return (
		<form onSubmit={form.onSubmit(setSubmitted)}>
			<Stack>
				<DateRangePicker key={form.key("period")} {...form.getInputProps("period")} />
				{form.errors.period && (
					<Text c="danger" size="sm">
						{form.errors.period}
					</Text>
				)}
				<Button type="submit">Save</Button>
				{submitted && <Code>{JSON.stringify(submitted)}</Code>}
			</Stack>
		</form>
	);
}

export const withForm: MantineDemo = { type: "code", component: Demo, code, maxWidth: 760 };
