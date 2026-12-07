import type { MantineDemo } from "@mantinex/demo";
import { ResourceMultiSelect } from "../ResourceMultiSelect";

const code = `
import { defineResource, ResourceMultiSelect } from "mantine-blocks";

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
    <ResourceMultiSelect
      resource="staff"
      label="Reviewers"
      placeholder="Search name or email"
      defaultValue={["stf_2", "stf_5"]}
    />
  );
}
`;

const reviewers = ["stf_2", "stf_5"];

function Demo() {
	return (
		<ResourceMultiSelect
			resource="staff"
			label="Reviewers"
			placeholder="Search name or email"
			defaultValue={reviewers}
		/>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 400, centered: true };
