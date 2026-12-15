import type { MantineDemo } from "@mantinex/demo";
import { passwordRules } from "../../../shared/passwordRules";
import { ResetPasswordCard } from "../ResetPasswordCard";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const rules = [passwordRules.minLength(12), passwordRules.number(), passwordRules.notContaining("ada")];

function Demo() {
	return (
		<ResetPasswordCard
			maw={380}
			mx="auto"
			email="ada@acme.com"
			description="password12345 appeared in a data breach."
			passwordRules={rules}
			signInHref="#sign-in"
			onSubmit={async (password) => {
				await wait();

				if (password === "password12345") {
					throw new Error("This password appeared in a data breach. Choose another.");
				}
			}}
		/>
	);
}

const code = `
import { passwordRules, ResetPasswordCard } from "mantine-saas-kit";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const rules = [passwordRules.minLength(12), passwordRules.number(), passwordRules.notContaining("ada")];

function Demo() {
  return (
    <ResetPasswordCard
      maw={380}
      mx="auto"
      email="ada@acme.com"
      description="password12345 appeared in a data breach."
      passwordRules={rules}
      signInHref="#sign-in"
      onSubmit={async (password) => {
        await wait();

        if (password === "password12345") {
          throw new Error("This password appeared in a data breach. Choose another.");
        }
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
