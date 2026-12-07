import type { MantineDemo } from "@mantinex/demo";
import { EntitySelect } from "../../../components/EntitySelect/EntitySelect";
import { useResourceSelect } from "../../useResourceSelect";

const code = `
import { defineResource, EntitySelect, useResourceSelect } from "mantine-blocks";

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

function AccountOwner() {
  const owner = useResourceSelect({ resource: "staff", defaultValue: "stf_2" });

  return <EntitySelect label="Account owner" placeholder="Search name or email" {...owner.props} />;
}

function Demo() {
  return <AccountOwner />;
}
`;

function AccountOwner() {
	const owner = useResourceSelect({ resource: "staff", defaultValue: "stf_2" });

	return <EntitySelect label="Account owner" placeholder="Search name or email" {...owner.props} />;
}

function Demo() {
	return <AccountOwner />;
}

export const useResourceSelectHook: MantineDemo = {
	type: "code",
	component: Demo,
	code,
	maxWidth: 400,
	centered: true,
};
