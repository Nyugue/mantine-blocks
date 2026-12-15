import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { type CodeSnippet, CodeSnippetTabs } from "../CodeSnippetTabs";

const key = "nw_live_4f9a1c7e2b8d6035";

const listReports: CodeSnippet[] = [
	{
		value: "curl",
		label: "cURL",
		language: "bash",
		code: `curl https://api.northwind.dev/v1/reports -H "Authorization: Bearer ${key}"`,
	},
	{
		value: "node",
		label: "Node.js",
		language: "js",
		code: `const res = await fetch("https://api.northwind.dev/v1/reports", {
  headers: { Authorization: "Bearer ${key}" },
});`,
	},
	{
		value: "python",
		label: "Python",
		language: "python",
		code: `res = requests.get(
    "https://api.northwind.dev/v1/reports",
    headers={"Authorization": "Bearer ${key}"},
)`,
	},
];

const createReport: CodeSnippet[] = [
	{
		value: "curl",
		label: "cURL",
		language: "bash",
		code: `curl https://api.northwind.dev/v1/reports -H "Authorization: Bearer ${key}" -d name="Weekly revenue"`,
	},
	{
		value: "node",
		label: "Node.js",
		language: "js",
		code: `await fetch("https://api.northwind.dev/v1/reports", {
  method: "POST",
  headers: { Authorization: "Bearer ${key}" },
  body: new URLSearchParams({ name: "Weekly revenue" }),
});`,
	},
	{
		value: "python",
		label: "Python",
		language: "python",
		code: `requests.post(
    "https://api.northwind.dev/v1/reports",
    headers={"Authorization": "Bearer ${key}"},
    data={"name": "Weekly revenue"},
)`,
	},
];

function Demo() {
	return (
		<Stack>
			<CodeSnippetTabs snippets={listReports} />
			<CodeSnippetTabs snippets={createReport} />
		</Stack>
	);
}

const code = `
import { Stack } from "@mantine/core";
import { type CodeSnippet, CodeSnippetTabs } from "mantine-saas-kit";

const key = "nw_live_4f9a1c7e2b8d6035";

const listReports: CodeSnippet[] = [
  {
    value: "curl",
    label: "cURL",
    language: "bash",
    code: \`curl https://api.northwind.dev/v1/reports -H "Authorization: Bearer \${key}"\`,
  },
  {
    value: "node",
    label: "Node.js",
    language: "js",
    code: \`const res = await fetch("https://api.northwind.dev/v1/reports", {
  headers: { Authorization: "Bearer \${key}" },
});\`,
  },
  {
    value: "python",
    label: "Python",
    language: "python",
    code: \`res = requests.get(
    "https://api.northwind.dev/v1/reports",
    headers={"Authorization": "Bearer \${key}"},
)\`,
  },
];

const createReport: CodeSnippet[] = [
  {
    value: "curl",
    label: "cURL",
    language: "bash",
    code: \`curl https://api.northwind.dev/v1/reports -H "Authorization: Bearer \${key}" -d name="Weekly revenue"\`,
  },
  {
    value: "node",
    label: "Node.js",
    language: "js",
    code: \`await fetch("https://api.northwind.dev/v1/reports", {
  method: "POST",
  headers: { Authorization: "Bearer \${key}" },
  body: new URLSearchParams({ name: "Weekly revenue" }),
});\`,
  },
  {
    value: "python",
    label: "Python",
    language: "python",
    code: \`requests.post(
    "https://api.northwind.dev/v1/reports",
    headers={"Authorization": "Bearer \${key}"},
    data={"name": "Weekly revenue"},
)\`,
  },
];

function Demo() {
  return (
    <Stack>
      <CodeSnippetTabs snippets={listReports} />
      <CodeSnippetTabs snippets={createReport} />
    </Stack>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
