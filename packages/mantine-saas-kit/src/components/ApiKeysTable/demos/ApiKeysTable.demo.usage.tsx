import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { ApiKey, ApiScope } from "../../../shared/apiKeys";
import { ApiKeysTable } from "../ApiKeysTable";

const scopes: ApiScope[] = [
	{ value: "issues", group: "Work", label: "Issues" },
	{ value: "comments", group: "Work", label: "Comments" },
	{ value: "members", group: "Workspace", label: "Members", readOnly: true },
	{ value: "webhooks", group: "Workspace", label: "Webhooks" },
];

const day = 86_400_000;
const now = Date.now();

const initialKeys: ApiKey[] = [
	{
		id: 1,
		name: "Production backend",
		hint: "trk_live_…a1b2",
		scopes: { issues: "write", comments: "write", members: "read" },
		createdAt: new Date(now - 90 * day),
		lastUsedAt: new Date(now - day / 24),
	},
	{
		id: 2,
		name: "Reporting",
		hint: "trk_live_…9f3c",
		scopes: { issues: "read" },
		createdAt: new Date(now - 30 * day),
		lastUsedAt: null,
	},
];

function Demo() {
	const [keys, setKeys] = useState(initialKeys);

	return (
		<ApiKeysTable
			withTableBorder
			borderRadius="md"
			keys={keys}
			scopes={scopes}
			onRevoke={async (key) => {
				await new Promise((resolve) => setTimeout(resolve, 600));
				setKeys((current) => current.filter((candidate) => candidate.id !== key.id));
			}}
		/>
	);
}

const code = `
import type { ApiKey, ApiScope } from "mantine-saas-kit";
import { ApiKeysTable } from "mantine-saas-kit";
import { useState } from "react";

const scopes: ApiScope[] = [
  { value: "issues", group: "Work", label: "Issues" },
  { value: "comments", group: "Work", label: "Comments" },
  { value: "members", group: "Workspace", label: "Members", readOnly: true },
  { value: "webhooks", group: "Workspace", label: "Webhooks" },
];

const day = 86_400_000;
const now = Date.now();

const initialKeys: ApiKey[] = [
  {
    id: 1,
    name: "Production backend",
    hint: "trk_live_…a1b2",
    scopes: { issues: "write", comments: "write", members: "read" },
    createdAt: new Date(now - 90 * day),
    lastUsedAt: new Date(now - day / 24),
  },
  {
    id: 2,
    name: "Reporting",
    hint: "trk_live_…9f3c",
    scopes: { issues: "read" },
    createdAt: new Date(now - 30 * day),
    lastUsedAt: null,
  },
];

function Demo() {
  const [keys, setKeys] = useState(initialKeys);

  return (
    <ApiKeysTable
      withTableBorder
      borderRadius="md"
      keys={keys}
      scopes={scopes}
      onRevoke={async (key) => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        setKeys((current) => current.filter((candidate) => candidate.id !== key.id));
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
