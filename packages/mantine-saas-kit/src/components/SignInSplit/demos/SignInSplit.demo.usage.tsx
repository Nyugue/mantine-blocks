import { Anchor, Image, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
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
			aside={<Image src={`${import.meta.env.BASE_URL}mountains.jpg`} alt="" pos="absolute" inset={0} h="100%" />}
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

					if (password !== "demo") {
						throw new Error("Wrong email or password");
					}
				}}
				description="The password is demo."
			/>
		</SignInSplit>
	);
}

const code = `
import { Anchor, Image, Text } from "@mantine/core";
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
      aside={<Image src="/mountains.jpg" alt="" pos="absolute" inset={0} h="100%" />}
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

          if (password !== "demo") {
            throw new Error("Wrong email or password");
          }
        }}
        description="The password is demo."
      />
    </SignInSplit>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
