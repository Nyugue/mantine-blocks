import type { MantineDemo } from "@mantinex/demo";
import { IconBrandGoogle } from "@tabler/icons-react";
import { LinkAccountCard } from "../LinkAccountCard";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
	return (
		<LinkAccountCard
			mx="auto"
			provider={{ value: "google", label: "Google", icon: <IconBrandGoogle /> }}
			email="ada@acme.com"
			forgotPasswordHref="#forgot-password"
			signInHref="#sign-in"
			onSubmit={async ({ password }) => {
				await wait();

				if (password !== "demo") {
					throw new Error("That password isn't right. It's demo here.");
				}
			}}
		/>
	);
}

const code = `
import { IconBrandGoogle } from "@tabler/icons-react";
import { LinkAccountCard } from "mantine-saas-kit";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
  return (
    <LinkAccountCard
      mx="auto"
      provider={{ value: "google", label: "Google", icon: <IconBrandGoogle /> }}
      email="ada@acme.com"
      forgotPasswordHref="#forgot-password"
      signInHref="#sign-in"
      onSubmit={async ({ password }) => {
        await wait();

        if (password !== "demo") {
          throw new Error("That password isn't right. It's demo here.");
        }
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
