import { Button, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { passwordRules } from "mantine-blocks";
import { useState } from "react";
import { SignUpCard } from "../SignUpCard";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const rules = [passwordRules.minLength(12), passwordRules.number()];

function Demo() {
	const [message, setMessage] = useState<string | null>(null);

	if (message)
		return (
			<Stack align="center">
				<Text>{message}</Text>
				<Button variant="default" onClick={() => setMessage(null)}>
					Back
				</Button>
			</Stack>
		);

	return (
		<SignUpCard
			maw={380}
			mx="auto"
			description="taken@example.com already has an account."
			passwordRules={rules}
			signInHref="#sign-in"
			terms="By creating an account, you agree to the terms of service."
			onSubmit={async ({ name, email }) => {
				await wait();

				if (email === "taken@example.com") throw new Error("An account already uses this email");

				setMessage(`Welcome, ${name}`);
			}}
		/>
	);
}

const code = `
import { Anchor, Button, Stack, Text } from "@mantine/core";
import { passwordRules } from "mantine-blocks";
import { SignUpCard } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const rules = [passwordRules.minLength(12), passwordRules.number()];

function Demo() {
  const [message, setMessage] = useState<string | null>(null);

  if (message)
    return (
      <Stack align="center">
        <Text>{message}</Text>
        <Button variant="default" onClick={() => setMessage(null)}>
          Back
        </Button>
      </Stack>
    );

  return (
    <SignUpCard
      maw={380}
      mx="auto"
      description="taken@example.com already has an account."
      passwordRules={rules}
      signInHref="#sign-in"
      terms="By creating an account, you agree to the terms of service."
      onSubmit={async ({ name, email }) => {
        await wait();

        if (email === "taken@example.com") throw new Error("An account already uses this email");

        setMessage(\`Welcome, \${name}\`);
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
