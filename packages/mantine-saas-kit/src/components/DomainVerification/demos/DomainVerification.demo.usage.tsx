import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { DomainVerification, type WorkspaceDomain } from "../DomainVerification";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const firstDomains: WorkspaceDomain[] = [
	{ domain: "northwind.dev", status: "verified", verifiedAt: "2026-02-01" },
	{
		domain: "northwind.io",
		status: "pending",
		record: { type: "TXT", name: "_northwind-challenge.northwind.io", value: "nw-verify=8f2c1d" },
	},
];

function Demo() {
	const [domains, setDomains] = useState(firstDomains);

	return (
		<DomainVerification
			maw={720}
			domains={domains}
			onAdd={async (domain) => {
				await wait();

				if (domains.some((other) => other.domain === domain)) {
					throw new Error("This domain is already on the list.");
				}

				setDomains((current) => [
					...current,
					{
						domain,
						status: "pending",
						record: { type: "TXT", name: `_northwind-challenge.${domain}`, value: "nw-verify=3a9e7b" },
					},
				]);
			}}
			onVerify={async (domain) => {
				await wait();

				if (domain.domain === "northwind.io") {
					throw new Error("We couldn't find the TXT record yet. Check it, or try again in a few hours.");
				}

				setDomains((current) =>
					current.map((other) =>
						other.domain === domain.domain
							? { domain: other.domain, status: "verified", verifiedAt: new Date() }
							: other,
					),
				);
			}}
			onRemove={async (domain) => {
				await wait();
				setDomains((current) => current.filter((other) => other.domain !== domain.domain));
			}}
		/>
	);
}

const code = `
import { DomainVerification, type WorkspaceDomain } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const firstDomains: WorkspaceDomain[] = [
  { domain: "northwind.dev", status: "verified", verifiedAt: "2026-02-01" },
  {
    domain: "northwind.io",
    status: "pending",
    record: { type: "TXT", name: "_northwind-challenge.northwind.io", value: "nw-verify=8f2c1d" },
  },
];

function Demo() {
  const [domains, setDomains] = useState(firstDomains);

  return (
    <DomainVerification
      maw={720}
      domains={domains}
      onAdd={async (domain) => {
        await wait();

        if (domains.some((other) => other.domain === domain)) {
          throw new Error("This domain is already on the list.");
        }

        setDomains((current) => [
          ...current,
          {
            domain,
            status: "pending",
            record: { type: "TXT", name: \`_northwind-challenge.\${domain}\`, value: "nw-verify=3a9e7b" },
          },
        ]);
      }}
      onVerify={async (domain) => {
        await wait();
        if (domain.domain === "northwind.io")
          throw new Error("We couldn't find the TXT record yet. Check it, or try again in a few hours.");
        setDomains((current) =>
          current.map((other) =>
            other.domain === domain.domain ? { domain: other.domain, status: "verified", verifiedAt: new Date() } : other,
          ),
        );
      }}
      onRemove={async (domain) => {
        await wait();
        setDomains((current) => current.filter((other) => other.domain !== domain.domain));
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
