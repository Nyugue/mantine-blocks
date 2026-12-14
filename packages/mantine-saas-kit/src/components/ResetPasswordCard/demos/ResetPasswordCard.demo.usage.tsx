import { Button, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { passwordRules } from "mantine-blocks";
import { useState } from "react";
import { ResetPasswordCard } from "../ResetPasswordCard";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const rules = [passwordRules.minLength(12), passwordRules.number(), passwordRules.notContaining("ada")];

function Demo() {
	const [saved, setSaved] = useState(false);

	if (saved)
		return (
			<Stack align="center">
				<Text>Your password is saved</Text>
				<Button variant="default" onClick={() => setSaved(false)}>
					Back
				</Button>
			</Stack>
		);

	return (
		<ResetPasswordCard
			maw={380}
			mx="auto"
			email="ada@acme.com"
			description="password12345 appeared in a data breach."
			passwordRules={rules}
			signInHref="#sign-in"
			onSubmit={async (password) => {
				await wait();

				if (password === "password12345") throw new Error("This password appeared in a data breach. Choose another.");

				setSaved(true);
			}}
		/>
	);
}

const code = `
import { Button, Stack, Text } from "@mantine/core";
import { passwordRules } from "mantine-blocks";
import { ResetPasswordCard } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const rules = [passwordRules.minLength(12), passwordRules.number(), passwordRules.notContaining("ada")];

function Demo() {
  const [saved, setSaved] = useState(false);

  if (saved)
    return (
      <Stack align="center">
        <Text>Your password is saved</Text>
        <Button variant="default" onClick={() => setSaved(false)}>
          Back
        </Button>
      </Stack>
    );

  return (
    <ResetPasswordCard
      maw={380}
      mx="auto"
      email="ada@acme.com"
      description="password12345 appeared in a data breach."
      passwordRules={rules}
      signInHref="#sign-in"
      onSubmit={async (password) => {
        await wait();

        if (password === "password12345") throw new Error("This password appeared in a data breach. Choose another.");

        setSaved(true);
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
