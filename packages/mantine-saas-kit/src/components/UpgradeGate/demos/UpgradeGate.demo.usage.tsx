import { Group, Paper, Stack, Switch, TextInput } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { UpgradeGate } from "../UpgradeGate";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
	const [business, setBusiness] = useState(false);
	const [withPreview, setWithPreview] = useState(true);

	return (
		<Stack gap="md" maw={520}>
			<Group gap="lg">
				<Switch
					label="On the Business plan"
					checked={business}
					onChange={(event) => setBusiness(event.currentTarget.checked)}
				/>
				<Switch
					label="With a preview"
					checked={withPreview}
					onChange={(event) => setWithPreview(event.currentTarget.checked)}
				/>
			</Group>

			<UpgradeGate
				allowed={business}
				plan="Business"
				withPreview={withPreview}
				onUpgrade={async () => {
					await wait();
					setBusiness(true);
				}}
			>
				<Paper withBorder p="md">
					<Stack gap="sm">
						<TextInput label="Sign-in URL" defaultValue="https://login.northwind.dev/saml" />
						<TextInput label="Entity ID" defaultValue="northwind-analytics" />
						<Switch label="Require single sign-on for every member" defaultChecked />
					</Stack>
				</Paper>
			</UpgradeGate>
		</Stack>
	);
}

const code = `
import { Group, Paper, Stack, Switch, TextInput } from "@mantine/core";
import { UpgradeGate } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
  const [business, setBusiness] = useState(false);
  const [withPreview, setWithPreview] = useState(true);

  return (
    <Stack gap="md" maw={520}>
      <Group gap="lg">
        <Switch label="On the Business plan" checked={business} onChange={(event) => setBusiness(event.currentTarget.checked)} />
        <Switch label="With a preview" checked={withPreview} onChange={(event) => setWithPreview(event.currentTarget.checked)} />
      </Group>

      <UpgradeGate
        allowed={business}
        plan="Business"
        withPreview={withPreview}
        onUpgrade={async () => {
          await wait();
          setBusiness(true);
        }}
      >
        <Paper withBorder p="md">
          <Stack gap="sm">
            <TextInput label="Sign-in URL" defaultValue="https://login.northwind.dev/saml" />
            <TextInput label="Entity ID" defaultValue="northwind-analytics" />
            <Switch label="Require single sign-on for every member" defaultChecked />
          </Stack>
        </Paper>
      </UpgradeGate>
    </Stack>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
