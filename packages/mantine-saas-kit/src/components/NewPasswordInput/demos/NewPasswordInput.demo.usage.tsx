import { Button, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { passwordRules } from "../../../shared/passwordRules";
import { NewPasswordInput } from "../NewPasswordInput";

const code = `
import { Button, Stack } from "@mantine/core";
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
  const [password, setPassword] = useState("");

  return (
    <Stack>
      <NewPasswordInput
        label="New password"
        value={password}
        onChange={(event) => setPassword(event.currentTarget.value)}
        rules={rules}
      />
      <Button variant="filled" disabled={!rules.every((rule) => rule.test(password))}>Change password</Button>
    </Stack>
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
	const [password, setPassword] = useState("");

	return (
		<Stack>
			<NewPasswordInput
				label="New password"
				value={password}
				onChange={(event) => setPassword(event.currentTarget.value)}
				rules={rules}
			/>
			<Button variant="filled" disabled={!rules.every((rule) => rule.test(password))}>
				Change password
			</Button>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
