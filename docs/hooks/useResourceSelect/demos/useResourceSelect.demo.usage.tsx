import type { MantineDemo } from "@mantinex/demo";
import { Refine } from "@refinedev/core";
import { EntitySelect } from "mantine-blocks";
import { useResourceSelect } from "mantine-blocks/refine";
import { dataProvider, resources } from "../../../refine/demoBackend";

const code = `
import { Refine } from "@refinedev/core";
import { EntitySelect } from "mantine-blocks";
import { useResourceSelect } from "mantine-blocks/refine";

const resources = [{ name: "staff", meta: { title: "name", search: ["name", "email"] } }];

function AccountOwner() {
  const owner = useResourceSelect({ resource: "staff", defaultValue: "stf_2" });

  return <EntitySelect label="Account owner" placeholder="Search name or email" {...owner.props} />;
}

function Demo() {
  return (
    <Refine dataProvider={dataProvider} resources={resources}>
      <AccountOwner />
    </Refine>
  );
}
`;

function AccountOwner() {
	const owner = useResourceSelect({ resource: "staff", defaultValue: "stf_2" });

	return <EntitySelect label="Account owner" placeholder="Search name or email" {...owner.props} />;
}

function Demo() {
	return (
		<Refine dataProvider={dataProvider} resources={resources} options={{ disableTelemetry: true }}>
			<AccountOwner />
		</Refine>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 400, centered: true };
