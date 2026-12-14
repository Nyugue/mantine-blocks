import { Button, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { InviteAcceptCard } from "../InviteAcceptCard";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
	const [answer, setAnswer] = useState<string | null>(null);
	const [accepts, setAccepts] = useState(0);

	if (answer)
		return (
			<Stack align="center">
				<Text>{answer}</Text>
				<Button variant="default" onClick={() => setAnswer(null)}>
					Back
				</Button>
			</Stack>
		);

	return (
		<InviteAcceptCard
			maw={400}
			mx="auto"
			workspace={{ name: "Acme" }}
			invitedBy={{ name: "Ada Moreau", email: "ada@acme.com" }}
			memberRole="Admin"
			email="bruno@acme.com"
			description="The first accept fails, to show the error."
			onAccept={async () => {
				await wait();
				setAccepts((count) => count + 1);

				if (accepts === 0) throw new Error("Acme has no seat left. Ask Ada to add one.");

				setAnswer("You joined Acme");
			}}
			onDecline={async () => {
				await wait();
				setAnswer("You declined the invitation");
			}}
		/>
	);
}

const code = `
import { Button, Stack, Text } from "@mantine/core";
import { InviteAcceptCard } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
  const [answer, setAnswer] = useState<string | null>(null);
  const [accepts, setAccepts] = useState(0);

  if (answer)
    return (
      <Stack align="center">
        <Text>{answer}</Text>
        <Button variant="default" onClick={() => setAnswer(null)}>
          Back
        </Button>
      </Stack>
    );

  return (
    <InviteAcceptCard
      maw={400}
      mx="auto"
      workspace={{ name: "Acme" }}
      invitedBy={{ name: "Ada Moreau", email: "ada@acme.com" }}
      memberRole="Admin"
      email="bruno@acme.com"
      description="The first accept fails, to show the error."
      onAccept={async () => {
        await wait();
        setAccepts((count) => count + 1);

        if (accepts === 0) throw new Error("Acme has no seat left. Ask Ada to add one.");

        setAnswer("You joined Acme");
      }}
      onDecline={async () => {
        await wait();
        setAnswer("You declined the invitation");
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
