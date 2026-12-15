import { Button, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { MfaChallengeCard } from "../MfaChallengeCard";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
	const [signedIn, setSignedIn] = useState(false);

	if (signedIn) {
		return (
			<Stack align="center">
				<Text>Signed in</Text>
				<Button variant="default" onClick={() => setSignedIn(false)}>
					Back
				</Button>
			</Stack>
		);
	}

	return (
		<MfaChallengeCard
			maw={380}
			mx="auto"
			signInHref="#sign-in"
			onSubmit={async ({ code }) => {
				await wait();

				if (code === "000000") {
					throw new Error("That code didn't work. Try again.");
				}

				setSignedIn(true);
			}}
		/>
	);
}

const code = `
import { Button, Stack, Text } from "@mantine/core";
import { MfaChallengeCard } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
  const [signedIn, setSignedIn] = useState(false);

  if (signedIn)
    return (
      <Stack align="center">
        <Text>Signed in</Text>
        <Button variant="default" onClick={() => setSignedIn(false)}>
          Back
        </Button>
      </Stack>
    );

  return (
    <MfaChallengeCard
      maw={380}
      mx="auto"
      signInHref="#sign-in"
      onSubmit={async ({ code }) => {
        await wait();

        if (code === "000000") {
          throw new Error("That code didn't work. Try again.");
        }

        setSignedIn(true);
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
