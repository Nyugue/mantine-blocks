import { Button, Stack, Text } from "@mantine/core";
import { useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { passwordRules } from "../../../shared/passwordRules";
import { NewPasswordInput } from "../NewPasswordInput";

const code = `
import { Button, Stack, Text } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { NewPasswordInput, passwordRules } from "mantine-saas-kit";

const common = new Set(["password1234", "qwertyuiop12", "letmein12345"]);

const rules = [
	passwordRules.minLength(12),
	passwordRules.number(),
	passwordRules.notContaining("ada", "Different from your email"),
	{ label: "Not a common password", test: (password: string) => !common.has(password.toLowerCase()) },
];

function Demo() {
  const [saved, setSaved] = useState(false);

  const form = useForm({
    initialValues: { password: "" },
    validate: { password: (value) => (rules.every((rule) => rule.test(value)) ? null : "Choose a stronger password") },
  });

  return (
    <form onSubmit={form.onSubmit(() => setSaved(true))}>
      <Stack>
        <NewPasswordInput
          label="New password"
          {...form.getInputProps("password")}
          rules={rules}
        />
        <Button variant="filled" type="submit">Save</Button>
        {saved && <Text size="sm">Password changed</Text>}
      </Stack>
    </form>
  );
}
`;

const common = new Set(["password1234", "qwertyuiop12", "letmein12345"]);

const rules = [
	passwordRules.minLength(12),
	passwordRules.number(),
	passwordRules.notContaining("ada", "Different from your email"),
	{ label: "Not a common password", test: (password: string) => !common.has(password.toLowerCase()) },
];

function Demo() {
	const [saved, setSaved] = useState(false);
	const form = useForm({
		initialValues: { password: "" },
		validate: { password: (value) => (rules.every((rule) => rule.test(value)) ? null : "Choose a stronger password") },
	});

	return (
		<form onSubmit={form.onSubmit(() => setSaved(true))}>
			<Stack>
				<NewPasswordInput label="New password" {...form.getInputProps("password")} rules={rules} />
				<Button variant="filled" type="submit">
					Save
				</Button>
				{saved && <Text size="sm">Password changed</Text>}
			</Stack>
		</form>
	);
}

export const withForm: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
