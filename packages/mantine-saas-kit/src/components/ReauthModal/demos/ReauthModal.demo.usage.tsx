import { Button, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { IconBrandGoogle } from "@tabler/icons-react";
import { useState } from "react";
import { ReauthModal } from "../ReauthModal";

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

const providers = [{ value: "google", label: "Google", icon: <IconBrandGoogle size={16} /> }];

function Demo() {
	const [confirmed, setConfirmed] = useState(false);

	return (
		<Stack align="center">
			<ReauthModal
				email="ada@northwind.dev"
				description="Enter your password to continue. It's demo here."
				methods={["password", "code"]}
				providers={providers}
				onProvider={wait}
				onSubmit={async ({ method, password, code }) => {
					await wait();

					if (method === "password" && password !== "demo") {
						throw new Error("That password isn't right");
					}

					if (method === "code" && code === "000000") {
						throw new Error("That code didn't work. Try again.");
					}
				}}
				onConfirmed={() => setConfirmed(true)}
			>
				<Button variant="default">Show recovery codes</Button>
			</ReauthModal>
			{confirmed && (
				<Text size="sm" c="dimmed">
					Confirmed: the recovery codes would show now.
				</Text>
			)}
		</Stack>
	);
}

const code = `
import { Button, Stack, Text } from "@mantine/core";
import { IconBrandGoogle } from "@tabler/icons-react";
import { ReauthModal } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

const providers = [{ value: "google", label: "Google", icon: <IconBrandGoogle size={16} /> }];

function Demo() {
  const [confirmed, setConfirmed] = useState(false);

  return (
    <Stack align="center">
      <ReauthModal
        email="ada@northwind.dev"
        description="Enter your password to continue. It's demo here."
        methods={["password", "code"]}
        providers={providers}
        onProvider={wait}
        onSubmit={async ({ method, password, code }) => {
          await wait();

          if (method === "password" && password !== "demo") {
            throw new Error("That password isn't right");
          }

          if (method === "code" && code === "000000") {
            throw new Error("That code didn't work. Try again.");
          }
        }}
        onConfirmed={() => setConfirmed(true)}
      >
        <Button variant="default">Show recovery codes</Button>
      </ReauthModal>
      {confirmed && (
        <Text size="sm" c="dimmed">
          Confirmed: the recovery codes would show now.
        </Text>
      )}
    </Stack>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
