import type { MantineDemo } from "@mantinex/demo";
import { CheckEmailCard } from "../CheckEmailCard";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
	return (
		<CheckEmailCard
			maw={380}
			mx="auto"
			email="ada@acme.com"
			resendCooldown={10}
			signInHref="#sign-in"
			onResend={wait}
		/>
	);
}

const code = `
import { CheckEmailCard } from "mantine-saas-kit";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
  return (
    <CheckEmailCard
      maw={380}
      mx="auto"
      email="ada@acme.com"
      resendCooldown={10}
      signInHref="#sign-in"
      onResend={wait}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
