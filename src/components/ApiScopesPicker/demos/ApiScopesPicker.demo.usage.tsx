import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { ApiScope, ApiScopesValue } from "../../../shared/apiKeys";
import { ApiScopesPicker } from "../ApiScopesPicker";

const scopes: ApiScope[] = [
	{ key: "issues", group: "Work", label: "Issues" },
	{ key: "comments", group: "Work", label: "Comments" },
	{ key: "members", group: "Workspace", label: "Members", readOnly: true },
	{ key: "webhooks", group: "Workspace", label: "Webhooks" },
];

function Demo() {
	const [value, setValue] = useState<ApiScopesValue>({ issues: "write", members: "read" });

	return <ApiScopesPicker scopes={scopes} value={value} onChange={setValue} />;
}

const code = `
import { type ApiScope, ApiScopesPicker, type ApiScopesValue } from "mantine-blocks";
import { useState } from "react";

const scopes: ApiScope[] = [
  { key: "issues", group: "Work", label: "Issues" },
  { key: "comments", group: "Work", label: "Comments" },
  { key: "members", group: "Workspace", label: "Members", readOnly: true },
  { key: "webhooks", group: "Workspace", label: "Webhooks" },
];

function Demo() {
  const [value, setValue] = useState<ApiScopesValue>({ issues: "write", members: "read" });

  return <ApiScopesPicker scopes={scopes} value={value} onChange={setValue} />;
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
