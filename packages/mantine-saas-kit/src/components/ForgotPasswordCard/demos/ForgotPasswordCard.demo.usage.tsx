import type { MantineDemo } from "@mantinex/demo";
import { ForgotPasswordCard } from "../ForgotPasswordCard";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
	return (
		<ForgotPasswordCard
			maw={380}
			mx="auto"
			resendCooldown={10}
			signInHref="#sign-in"
			onSubmit={async (email) => {
				await wait();

				if (email === "taken@example.com") {
					throw new Error("We couldn't send the email. Try again in a minute.");
				}
			}}
		/>
	);
}

const code = `
import { ForgotPasswordCard } from "mantine-saas-kit";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
  return (
    <ForgotPasswordCard
      maw={380}
      mx="auto"
      resendCooldown={10}
      signInHref="#sign-in"
      onSubmit={async (email) => {
        await wait();

        if (email === "taken@example.com") {
          throw new Error("We couldn't send the email. Try again in a minute.");
        }
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
