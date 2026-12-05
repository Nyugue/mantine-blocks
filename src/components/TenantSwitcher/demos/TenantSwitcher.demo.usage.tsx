import { Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { EntityOption } from "../../../shared/entitySearch";
import { TenantSwitcher } from "../TenantSwitcher";

const code = `
import { Stack, Text } from "@mantine/core";
import { type EntityOption, TenantSwitcher } from "mantine-blocks";
import { useState } from "react";

const tenants: EntityOption[] = [
  { id: "ten_northwind", name: "Northwind Traders" },
  { id: "ten_blue_harbor", name: "Blue Harbor Studio" },
  { id: "ten_kestrel", name: "Kestrel Analytics" },
];

function Demo() {
  const [tenant, setTenant] = useState<string | null>(null);

  return (
    <Stack maw={260}>
      <TenantSwitcher tenants={tenants} value={tenant} onChange={setTenant} withAll />
      <Text size="sm" c="dimmed">
        Showing: {tenant ?? "every tenant"}
      </Text>
    </Stack>
  );
}
`;

const tenants: EntityOption[] = [
	{ id: "ten_northwind", name: "Northwind Traders" },
	{ id: "ten_blue_harbor", name: "Blue Harbor Studio" },
	{ id: "ten_kestrel", name: "Kestrel Analytics" },
];

function Demo() {
	const [tenant, setTenant] = useState<string | null>(null);

	return (
		<Stack maw={260}>
			<TenantSwitcher tenants={tenants} value={tenant} onChange={setTenant} withAll />
			<Text size="sm" c="dimmed">
				Showing: {tenant ?? "every tenant"}
			</Text>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
