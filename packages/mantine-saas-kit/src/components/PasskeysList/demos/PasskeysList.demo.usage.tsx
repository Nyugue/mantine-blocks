import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { type Passkey, PasskeysList } from "../PasskeysList";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const firstPasskeys: Passkey[] = [
	{ id: "pk_1", name: "MacBook Touch ID", createdAt: "2026-01-04", lastUsedAt: "2026-12-14T08:20:00Z" },
	{ id: "pk_2", name: "iPhone 16", createdAt: "2026-06-18", lastUsedAt: "2026-12-09T19:45:00Z" },
	{ id: "pk_3", name: "YubiKey 5C", createdAt: "2026-11-30" },
];

function Demo() {
	const [passkeys, setPasskeys] = useState(firstPasskeys);

	return (
		<PasskeysList
			maw={620}
			passkeys={passkeys}
			onAdd={async () => {
				await wait();
				setPasskeys((current) => [
					...current,
					{ id: `pk_${Date.now()}`, name: "Chrome on Windows", createdAt: new Date() },
				]);
			}}
			onRename={async (passkey, name) => {
				await wait();

				if (passkeys.some((other) => other.id !== passkey.id && other.name === name)) {
					throw new Error("Another passkey has this name.");
				}

				setPasskeys((current) => current.map((other) => (other.id === passkey.id ? { ...other, name } : other)));
			}}
			onRemove={async (passkey) => {
				await wait();
				setPasskeys((current) => current.filter((other) => other.id !== passkey.id));
			}}
		/>
	);
}

const code = `
import { type Passkey, PasskeysList } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const firstPasskeys: Passkey[] = [
  { id: "pk_1", name: "MacBook Touch ID", createdAt: "2026-01-04", lastUsedAt: "2026-12-14T08:20:00Z" },
  { id: "pk_2", name: "iPhone 16", createdAt: "2026-06-18", lastUsedAt: "2026-12-09T19:45:00Z" },
  { id: "pk_3", name: "YubiKey 5C", createdAt: "2026-11-30" },
];

function Demo() {
  const [passkeys, setPasskeys] = useState(firstPasskeys);

  return (
    <PasskeysList
      maw={620}
      passkeys={passkeys}
      onAdd={async () => {
        await wait();
        setPasskeys((current) => [
          ...current,
          { id: \`pk_\${Date.now()}\`, name: "Chrome on Windows", createdAt: new Date() },
        ]);
      }}
      onRename={async (passkey, name) => {
        await wait();
        if (passkeys.some((other) => other.id !== passkey.id && other.name === name))
          throw new Error("Another passkey has this name.");
        setPasskeys((current) => current.map((other) => (other.id === passkey.id ? { ...other, name } : other)));
      }}
      onRemove={async (passkey) => {
        await wait();
        setPasskeys((current) => current.filter((other) => other.id !== passkey.id));
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
