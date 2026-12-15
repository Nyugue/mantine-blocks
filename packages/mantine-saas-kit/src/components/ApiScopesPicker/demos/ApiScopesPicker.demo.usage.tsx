import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { ApiScope, ApiScopesValue } from "../../../shared/apiKeys";
import { ApiScopesPicker } from "../ApiScopesPicker";

const scopes: ApiScope[] = [
	{ value: "issues", group: "Work", label: "Issues" },
	{ value: "comments", group: "Work", label: "Comments" },
	{ value: "members", group: "Workspace", label: "Members", readOnly: true },
	{ value: "webhooks", group: "Workspace", label: "Webhooks" },
	{ value: "billing", group: "Workspace", label: "Billing", disabledReason: "Only the owner's keys can reach billing" },
];

function Demo() {
	const [value, setValue] = useState<ApiScopesValue>({ issues: "write", members: "read" });

	return <ApiScopesPicker scopes={scopes} value={value} onChange={setValue} />;
}

const code = `
import { type ApiScope, ApiScopesPicker, type ApiScopesValue } from "mantine-saas-kit";
import { useState } from "react";

const scopes: ApiScope[] = [
  { value: "issues", group: "Work", label: "Issues" },
  { value: "comments", group: "Work", label: "Comments" },
  { value: "members", group: "Workspace", label: "Members", readOnly: true },
  { value: "webhooks", group: "Workspace", label: "Webhooks" },
  { value: "billing", group: "Workspace", label: "Billing", disabledReason: "Only the owner's keys can reach billing" },
];

function Demo() {
  const [value, setValue] = useState<ApiScopesValue>({ issues: "write", members: "read" });

  return <ApiScopesPicker scopes={scopes} value={value} onChange={setValue} />;
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
