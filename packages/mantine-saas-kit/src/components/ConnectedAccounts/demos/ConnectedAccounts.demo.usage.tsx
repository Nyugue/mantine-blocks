import type { MantineDemo } from "@mantinex/demo";
import { IconBrandGithub, IconBrandGoogle, IconBrandSlack } from "@tabler/icons-react";
import { useState } from "react";
import { type ConnectedAccount, ConnectedAccounts } from "../ConnectedAccounts";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const providers = [
	{ value: "google", label: "Google", icon: <IconBrandGoogle size={16} /> },
	{ value: "github", label: "GitHub", icon: <IconBrandGithub size={16} /> },
	{ value: "slack", label: "Slack", icon: <IconBrandSlack size={16} /> },
];

const names: Record<string, string> = { google: "ada@gmail.com", github: "ada-lovelace" };

const firstAccounts: ConnectedAccount[] = [
	{ provider: "google", name: "ada@gmail.com", connectedAt: "2026-03-02" },
	{ provider: "github", name: "ada-lovelace", connectedAt: "2026-11-28" },
];

function Demo() {
	const [accounts, setAccounts] = useState(firstAccounts);

	return (
		<ConnectedAccounts
			maw={620}
			providers={providers}
			accounts={accounts.map((account) =>
				accounts.length === 1 ? { ...account, disabledReason: "It's the only way you sign in." } : account,
			)}
			onConnect={async (provider) => {
				await wait();

				if (provider === "slack") {
					throw new Error("Slack didn't answer. Try again in a minute.");
				}

				setAccounts((current) => [...current, { provider, name: names[provider], connectedAt: new Date() }]);
			}}
			onDisconnect={async (account) => {
				await wait();
				setAccounts((current) => current.filter((other) => other.provider !== account.provider));
			}}
		/>
	);
}

const code = `
import { IconBrandGithub, IconBrandGoogle, IconBrandSlack } from "@tabler/icons-react";
import { type ConnectedAccount, ConnectedAccounts } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const providers = [
  { value: "google", label: "Google", icon: <IconBrandGoogle size={16} /> },
  { value: "github", label: "GitHub", icon: <IconBrandGithub size={16} /> },
  { value: "slack", label: "Slack", icon: <IconBrandSlack size={16} /> },
];

const names: Record<string, string> = { google: "ada@gmail.com", github: "ada-lovelace" };

const firstAccounts: ConnectedAccount[] = [
  { provider: "google", name: "ada@gmail.com", connectedAt: "2026-03-02" },
  { provider: "github", name: "ada-lovelace", connectedAt: "2026-11-28" },
];

function Demo() {
  const [accounts, setAccounts] = useState(firstAccounts);

  return (
    <ConnectedAccounts
      maw={620}
      providers={providers}
      accounts={accounts.map((account) =>
        accounts.length === 1 ? { ...account, disabledReason: "It's the only way you sign in." } : account,
      )}
      onConnect={async (provider) => {
        await wait();

        if (provider === "slack") {
          throw new Error("Slack didn't answer. Try again in a minute.");
        }

        setAccounts((current) => [...current, { provider, name: names[provider], connectedAt: new Date() }]);
      }}
      onDisconnect={async (account) => {
        await wait();
        setAccounts((current) => current.filter((other) => other.provider !== account.provider));
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
