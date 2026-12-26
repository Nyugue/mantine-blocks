import type { MantineDemo } from "@mantinex/demo";
import { IconBrandGoogle } from "@tabler/icons-react";
import { useState } from "react";
import { passwordRules } from "../../../shared/passwordRules";
import { type ConnectedAccount, ConnectedAccounts } from "../ConnectedAccounts";

const rules = [passwordRules.minLength(12), passwordRules.number()];

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const providers = [{ value: "google", label: "Google", icon: <IconBrandGoogle /> }];

const firstAccounts: ConnectedAccount[] = [{ provider: "google", name: "ada@gmail.com", connectedAt: "2026-03-02" }];

function Demo() {
	const [accounts, setAccounts] = useState(firstAccounts);
	const [changedAt, setChangedAt] = useState<Date>();

	return (
		<ConnectedAccounts
			maw={620}
			providers={providers}
			accounts={accounts.map((account) =>
				changedAt ? account : { ...account, disabledReason: "Set a password first: it's the only way you sign in." },
			)}
			password={{ set: changedAt !== undefined, changedAt }}
			changePasswordProps={{ email: "ada@gmail.com", passwordRules: rules }}
			onPasswordChange={async () => {
				await wait();
				setChangedAt(new Date());
			}}
			onConnect={async (provider) => {
				await wait();
				setAccounts([{ provider, name: "ada@gmail.com", connectedAt: new Date() }]);
			}}
			onDisconnect={async () => {
				await wait();
				setAccounts([]);
			}}
		/>
	);
}

const code = `
import { IconBrandGoogle } from "@tabler/icons-react";
import { type ConnectedAccount, ConnectedAccounts, passwordRules } from "mantine-saas-kit";
import { useState } from "react";

const rules = [passwordRules.minLength(12), passwordRules.number()];

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const providers = [{ value: "google", label: "Google", icon: <IconBrandGoogle /> }];

const firstAccounts: ConnectedAccount[] = [{ provider: "google", name: "ada@gmail.com", connectedAt: "2026-03-02" }];

function Demo() {
  const [accounts, setAccounts] = useState(firstAccounts);
  const [changedAt, setChangedAt] = useState<Date>();

  return (
    <ConnectedAccounts
      maw={620}
      providers={providers}
      accounts={accounts.map((account) =>
        changedAt ? account : { ...account, disabledReason: "Set a password first: it's the only way you sign in." },
      )}
      password={{ set: changedAt !== undefined, changedAt }}
      changePasswordProps={{ email: "ada@gmail.com", passwordRules: rules }}
      onPasswordChange={async () => {
        await wait();
        setChangedAt(new Date());
      }}
      onConnect={async (provider) => {
        await wait();
        setAccounts([{ provider, name: "ada@gmail.com", connectedAt: new Date() }]);
      }}
      onDisconnect={async () => {
        await wait();
        setAccounts([]);
      }}
    />
  );
}
`;

export const password: MantineDemo = { type: "code", component: Demo, code };
