import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { ProfileSection } from "../ProfileSection";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
	const [avatar, setAvatar] = useState<string | null>(null);

	return (
		<ProfileSection
			maw={480}
			defaultValues={{ name: "Ada Lovelace", email: "ada@northwind.dev" }}
			avatar={avatar}
			emailDescription="We'll send a link to confirm a new address. Try one outside northwind.dev to see an error."
			onAvatarChange={async (file) => {
				await wait();
				setAvatar(file && URL.createObjectURL(file));
			}}
			onSubmit={async (values) => {
				await wait();

				if (!values.email.endsWith("@northwind.dev")) {
					throw new Error("Use your northwind.dev address.");
				}
			}}
		/>
	);
}

const code = `
import { ProfileSection } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
  const [avatar, setAvatar] = useState<string | null>(null);

  return (
    <ProfileSection
      maw={480}
      defaultValues={{ name: "Ada Lovelace", email: "ada@northwind.dev" }}
      avatar={avatar}
      emailDescription="We'll send a link to confirm a new address"
      onAvatarChange={async (file) => {
        await wait();
        setAvatar(file && URL.createObjectURL(file));
      }}
      onSubmit={async (values) => {
        await wait();

        if (!values.email.endsWith("@northwind.dev")) {
          throw new Error("Use your northwind.dev address.");
        }
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
