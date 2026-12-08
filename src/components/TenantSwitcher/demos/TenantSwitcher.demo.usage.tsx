import { Box, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { EntityOption } from "../../../shared/entitySearch";
import { TenantSwitcher, type TenantSwitcherProps } from "../TenantSwitcher";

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
      <TenantSwitcher tenants={tenants} value={tenant} onChange={setTenant}{{props}} />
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

function Demo(props: Partial<TenantSwitcherProps>) {
	const [tenant, setTenant] = useState<string | null>(null);

	return (
		<Stack maw={260}>
			<Box w={props.collapsed ? "fit-content" : undefined}>
				<TenantSwitcher tenants={tenants} value={tenant} onChange={setTenant} {...props} />
			</Box>
			<Text size="sm" c="dimmed">
				Showing: {tenant ?? "every tenant"}
			</Text>
		</Stack>
	);
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	controls: [
		{ prop: "withAll", type: "boolean", initialValue: true, libraryValue: false },
		{ prop: "collapsed", type: "boolean", initialValue: false, libraryValue: false },
		{ prop: "placeholder", type: "string", initialValue: "Pick a tenant", libraryValue: "Pick a tenant" },
	],
};
