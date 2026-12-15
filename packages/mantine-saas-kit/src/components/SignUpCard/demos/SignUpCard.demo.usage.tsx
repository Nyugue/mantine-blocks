import { Button, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { IconBrandGithub, IconBrandGoogle } from "@tabler/icons-react";
import { useState } from "react";
import { passwordRules } from "../../../shared/passwordRules";
import { SignUpCard } from "../SignUpCard";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const rules = [passwordRules.minLength(12), passwordRules.number()];

const providers = [
	{ value: "google", label: "Google", icon: <IconBrandGoogle size={16} /> },
	{ value: "github", label: "GitHub", icon: <IconBrandGithub size={16} /> },
];

function Demo() {
	const [message, setMessage] = useState<string | null>(null);

	if (message) {
		return (
			<Stack align="center">
				<Text>{message}</Text>
				<Button variant="default" onClick={() => setMessage(null)}>
					Back
				</Button>
			</Stack>
		);
	}

	return (
		<SignUpCard
			maw={380}
			mx="auto"
			description="taken@example.com already has an account."
			passwordRules={rules}
			signInHref="#sign-in"
			terms="By creating an account, you agree to the terms of service."
			providers={providers}
			onProvider={async (provider) => {
				await wait();
				setMessage(`Signed up with ${provider}`);
			}}
			onSubmit={async ({ email }) => {
				await wait();

				if (email === "taken@example.com") {
					throw new Error("An account already uses this email");
				}
			}}
			withCheckEmail
			resendCooldown={10}
			onResend={wait}
		/>
	);
}

const code = `
import { Button, Stack, Text } from "@mantine/core";
import { IconBrandGithub, IconBrandGoogle } from "@tabler/icons-react";
import { passwordRules, SignUpCard } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const rules = [passwordRules.minLength(12), passwordRules.number()];

const providers = [
  { value: "google", label: "Google", icon: <IconBrandGoogle size={16} /> },
  { value: "github", label: "GitHub", icon: <IconBrandGithub size={16} /> },
];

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
      providers={providers}
      onProvider={async (provider) => {
        await wait();
        setMessage(\`Signed up with \${provider}\`);
      }}
      onSubmit={async ({ email }) => {
        await wait();

        if (email === "taken@example.com") {
          throw new Error("An account already uses this email");
        }
      }}
      withCheckEmail
      resendCooldown={10}
      onResend={wait}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
