import type { MantineDemo } from "@mantinex/demo";
import { ResourceSelect } from "../ResourceSelect";

const code = `
import { defineResource, ResourceSelect } from "mantine-blocks";

const staff = defineResource({
  name: "staff",
  title: "name",
  search: ["name", "email"],
  data: {
    list: ({ where, sort, page, pageSize }) => api.staff.list({ where, sort, page, pageSize }),
    get: (ids) => api.staff.byIds(ids),
  },
});

// Registered once, in <BlocksProvider resources={[staff]}>

function Demo() {
  return (
    <ResourceSelect
      resource="staff"
      label="Account owner"
      placeholder="Search name or email"
      defaultValue="stf_2"
    />
  );
}
`;

function Demo() {
	return (
		<ResourceSelect resource="staff" label="Account owner" placeholder="Search name or email" defaultValue="stf_2" />
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 400, centered: true };
