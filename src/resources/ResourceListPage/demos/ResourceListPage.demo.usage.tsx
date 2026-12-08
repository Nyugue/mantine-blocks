import { Button } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { IconPlus } from "@tabler/icons-react";
import { ResourceListPage } from "../ResourceListPage";

const code = `
import { Button } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { ResourceListPage } from "mantine-blocks";

const defaultView = { pageSize: 5, sort: { field: "name", direction: "asc" } };

function Demo() {
  return (
    <ResourceListPage
      resource="staff"
      description="Everyone who can sign in to the back office"
      columns={["name", "email", "team"]}
      defaultView={defaultView}
      savedViews="staff-views"
      withTableBorder
    >
      <Button leftSection={<IconPlus size="1em" aria-hidden />}>Invite</Button>
    </ResourceListPage>
  );
}
`;

const defaultView = { pageSize: 5, sort: { field: "name", direction: "asc" as const } };

function Demo() {
	return (
		<ResourceListPage
			resource="staff"
			description="Everyone who can sign in to the back office"
			columns={["name", "email", "team"]}
			defaultView={defaultView}
			savedViews="staff-views"
			withTableBorder
		>
			<Button leftSection={<IconPlus size="1em" aria-hidden />}>Invite</Button>
		</ResourceListPage>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
