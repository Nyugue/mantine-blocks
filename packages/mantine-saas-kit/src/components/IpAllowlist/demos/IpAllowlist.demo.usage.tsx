import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { IpAllowlist, type IpAllowlistEntry } from "../IpAllowlist";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const firstEntries: IpAllowlistEntry[] = [
	{ value: "203.0.113.0/24", label: "Paris office" },
	{ value: "2001:db8:4f::/48", label: "VPN" },
];

function Demo() {
	const [entries, setEntries] = useState(firstEntries);
	const [enforced, setEnforced] = useState(false);

	return (
		<IpAllowlist
			maw={720}
			entries={entries}
			currentIp="198.51.100.7"
			enforced={enforced}
			onEnforcedChange={async (next) => {
				await wait();
				setEnforced(next);
			}}
			onAdd={async (entry) => {
				await wait();

				if (entries.some((other) => other.value === entry.value)) {
					throw new Error("This address is already on the list.");
				}

				setEntries((current) => [...current, entry]);
			}}
			onRemove={async (entry) => {
				await wait();
				setEntries((current) => current.filter((other) => other.value !== entry.value));
			}}
		/>
	);
}

const code = `
import { IpAllowlist, type IpAllowlistEntry } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const firstEntries: IpAllowlistEntry[] = [
  { value: "203.0.113.0/24", label: "Paris office" },
  { value: "2001:db8:4f::/48", label: "VPN" },
];

function Demo() {
  const [entries, setEntries] = useState(firstEntries);
  const [enforced, setEnforced] = useState(false);

  return (
    <IpAllowlist
      maw={720}
      entries={entries}
      currentIp="198.51.100.7"
      enforced={enforced}
      onEnforcedChange={async (next) => {
        await wait();
        setEnforced(next);
      }}
      onAdd={async (entry) => {
        await wait();

        if (entries.some((other) => other.value === entry.value)) {
          throw new Error("This address is already on the list.");
        }

        setEntries((current) => [...current, entry]);
      }}
      onRemove={async (entry) => {
        await wait();
        setEntries((current) => current.filter((other) => other.value !== entry.value));
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
