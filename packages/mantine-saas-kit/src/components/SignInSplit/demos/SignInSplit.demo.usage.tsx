import { Anchor, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { UserChip } from "mantine-blocks";
import { SignInCard } from "../../SignInCard/SignInCard";
import { SignInSplit } from "../SignInSplit";

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

function Demo() {
	return (
		<SignInSplit
			mih={560}
			logo={
				<Text fw={700} size="lg">
					Northwind Analytics
				</Text>
			}
			aside={
				<Stack gap="lg">
					<Text size="xl" fw={500}>
						“We stopped arguing about numbers. Every team reads the same dashboards now.”
					</Text>
					<UserChip user={{ name: "Grace Lindqvist" }}>Head of data, Kestrel Labs</UserChip>
				</Stack>
			}
			footer={
				<>
					<Anchor size="xs" c="dimmed" href="#terms">
						Terms
					</Anchor>
					<Anchor size="xs" c="dimmed" href="#privacy">
						Privacy
					</Anchor>
				</>
			}
		>
			<SignInCard
				onSubmit={async ({ password }) => {
					await wait();
					if (password !== "demo") throw new Error("Wrong email or password");
				}}
				description="The password is demo."
			/>
		</SignInSplit>
	);
}

const code = `
import { Anchor, Stack, Text } from "@mantine/core";
import { UserChip } from "mantine-blocks";
import { SignInCard, SignInSplit } from "mantine-saas-kit";

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

function Demo() {
  return (
    <SignInSplit
      mih={560}
      logo={
        <Text fw={700} size="lg">
          Northwind Analytics
        </Text>
      }
      aside={
        <Stack gap="lg">
          <Text size="xl" fw={500}>
            “We stopped arguing about numbers. Every team reads the same dashboards now.”
          </Text>
          <UserChip user={{ name: "Grace Lindqvist" }}>Head of data, Kestrel Labs</UserChip>
        </Stack>
      }
      footer={
        <>
          <Anchor size="xs" c="dimmed" href="#terms">
            Terms
          </Anchor>
          <Anchor size="xs" c="dimmed" href="#privacy">
            Privacy
          </Anchor>
        </>
      }
    >
      <SignInCard
        onSubmit={async ({ password }) => {
          await wait();
          if (password !== "demo") throw new Error("Wrong email or password");
        }}
        description="The password is demo."
      />
    </SignInSplit>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
