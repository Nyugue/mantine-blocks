import type { MantineDemo } from "@mantinex/demo";
import { ResourceTable } from "../ResourceTable";

const code = `
import { defineResource, ResourceTable } from "mantine-blocks";

const staff = defineResource({
  name: "staff",
  title: "name",
  search: ["name", "email"],
  fields: [
    { name: "name", label: "Name", type: "text", sortable: true, filterable: true },
    { name: "email", label: "Email", type: "text" },
    { name: "team", label: "Team", type: "enum", options: teamOptions, sortable: true, filterable: true },
  ],
  data: {
    list: ({ where, sort, page, pageSize }) => api.staff.list({ where, sort, page, pageSize }),
    get: (ids) => api.staff.byIds(ids),
  },
});

// Registered once, in <BlocksProvider resources={[staff]}>

const defaultView = { pageSize: 5, sort: { field: "name", direction: "asc" } };

function Demo() {
  return <ResourceTable resource="staff" columns={["name", "email", "team"]} defaultView={defaultView} />;
}
`;

const defaultView = { pageSize: 5, sort: { field: "name", direction: "asc" as const } };

function Demo() {
	return <ResourceTable resource="staff" columns={["name", "email", "team"]} defaultView={defaultView} />;
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
