import { Button, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { SignInCard } from "../SignInCard";

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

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
			forgotPasswordHref="#forgot-password"
			signUpHref="#sign-up"
			onSso={async () => {
				await wait();
				setMessage("Signed in with single sign-on");
			}}
			onSubmit={async ({ method, email, password }) => {
				await wait();

				if (method === "password" && password !== "demo") throw new Error("Wrong email or password");

				setMessage(method === "link" ? `We sent a sign-in link to ${email}` : `Signed in as ${email}`);
			}}
		/>
	);
}

const code = `
import { Button, Stack, Text } from "@mantine/core";
import { SignInCard } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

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
      forgotPasswordHref="#forgot-password"
      signUpHref="#sign-up"
      onSso={async () => {
        await wait();
        setMessage("Signed in with single sign-on");
      }}
      onSubmit={async ({ method, email, password }) => {
        await wait();

        if (method === "password" && password !== "demo") throw new Error("Wrong email or password");

        setMessage(method === "link" ? \`We sent a sign-in link to \${email}\` : \`Signed in as \${email}\`);
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
