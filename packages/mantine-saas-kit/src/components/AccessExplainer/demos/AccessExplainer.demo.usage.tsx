import type { MantineDemo } from "@mantinex/demo";
import { AccessExplainer, type AccessSource } from "../AccessExplainer";

const sources: AccessSource[] = [
	{ kind: "role", label: "Member", effect: "allow", description: "Members can send and refund invoices" },
	{ kind: "group", label: "Finance", effect: "allow", description: "Synced from the identity provider" },
	{ kind: "policy", label: "Refunds need two-factor authentication", effect: "deny", description: "Hers is off" },
];

function Demo() {
	return (
		<AccessExplainer
			maw={720}
			allowed={false}
			title="Ines Moreau can't refund payments"
			description="A policy that denies wins over the roles and groups that allow."
			sources={sources}
		/>
	);
}

const code = `
import { AccessExplainer, type AccessSource } from "mantine-saas-kit";

const sources: AccessSource[] = [
  { kind: "role", label: "Member", effect: "allow", description: "Members can send and refund invoices" },
  { kind: "group", label: "Finance", effect: "allow", description: "Synced from the identity provider" },
  { kind: "policy", label: "Refunds need two-factor authentication", effect: "deny", description: "Hers is off" },
];

function Demo() {
  return (
    <AccessExplainer
      maw={720}
      allowed={false}
      title="Ines Moreau can't refund payments"
      description="A policy that denies wins over the roles and groups that allow."
      sources={sources}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
