import { Button, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { IconBrandGithub, IconBrandGoogle, IconKey } from "@tabler/icons-react";
import { useState } from "react";
import { SignInCard } from "../SignInCard";

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

const providers = [
	{ value: "google", label: "Google", icon: <IconBrandGoogle size={16} /> },
	{ value: "github", label: "GitHub", icon: <IconBrandGithub size={16} /> },
	{ value: "sso", label: "SSO", icon: <IconKey size={16} /> },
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
		<SignInCard
			maw={380}
			mx="auto"
			description="The password is demo."
			methods={["password", "link"]}
			resendCooldown={10}
			forgotPasswordHref="#forgot-password"
			signUpHref="#sign-up"
			providers={providers}
			onProvider={async (provider) => {
				await wait();
				setMessage(`Signed in with ${provider}`);
			}}
			onSubmit={async ({ method, email, password }) => {
				await wait();

				if (method === "link") {
					return;
				}

				if (password !== "demo") {
					throw new Error("Wrong email or password");
				}

				setMessage(`Signed in as ${email}`);
			}}
		/>
	);
}

const code = `
import { Button, Stack, Text } from "@mantine/core";
import { IconBrandGithub, IconBrandGoogle, IconKey } from "@tabler/icons-react";
import { SignInCard } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

const providers = [
  { value: "google", label: "Google", icon: <IconBrandGoogle size={16} /> },
  { value: "github", label: "GitHub", icon: <IconBrandGithub size={16} /> },
  { value: "sso", label: "SSO", icon: <IconKey size={16} /> },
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
    <SignInCard
      maw={380}
      mx="auto"
      description="The password is demo."
      methods={["password", "link"]}
      resendCooldown={10}
      forgotPasswordHref="#forgot-password"
      signUpHref="#sign-up"
      providers={providers}
      onProvider={async (provider) => {
        await wait();
        setMessage(\`Signed in with \${provider}\`);
      }}
      onSubmit={async ({ method, email, password }) => {
        await wait();

        if (method === "link") {
          return;
        }

        if (password !== "demo") {
          throw new Error("Wrong email or password");
        }

        setMessage(\`Signed in as \${email}\`);
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
