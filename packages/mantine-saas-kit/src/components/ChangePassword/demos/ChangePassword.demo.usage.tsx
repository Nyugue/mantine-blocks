import { Button } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { passwordRules } from "../../../shared/passwordRules";
import { ChangePassword } from "../ChangePassword";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const rules = [passwordRules.minLength(12), passwordRules.number()];

function Demo() {
	return (
		<ChangePassword
			email="ada@acme.com"
			description="Your current password is demo here."
			passwordRules={rules}
			successMessage="Password changed"
			onSubmit={async ({ currentPassword }) => {
				await wait();

				if (currentPassword !== "demo") {
					throw new Error("That isn't your current password");
				}
			}}
		>
			<Button>Change password</Button>
		</ChangePassword>
	);
}

const code = `
import { Button } from "@mantine/core";
import { ChangePassword, passwordRules } from "mantine-saas-kit";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const rules = [passwordRules.minLength(12), passwordRules.number()];

function Demo() {
  return (
    <ChangePassword
      email="ada@acme.com"
      description="Your current password is demo here."
      passwordRules={rules}
      successMessage="Password changed"
      onSubmit={async ({ currentPassword }) => {
        await wait();

        if (currentPassword !== "demo") {
          throw new Error("That isn't your current password");
        }
      }}
    >
      <Button>Change password</Button>
    </ChangePassword>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
