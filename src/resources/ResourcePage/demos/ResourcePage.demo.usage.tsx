import type { MantineDemo } from "@mantinex/demo";
import { RecordDetails } from "../../../components/RecordDetails/RecordDetails";
import { ResourcePage } from "../ResourcePage";

const code = `
import { defineResource, RecordDetails, ResourcePage } from "mantine-blocks";

const staff = defineResource<Member>({
  name: "staff",
  title: "name",
  data: { get: (ids) => api.staff.byIds(ids) },
  fields: [
    { name: "email", label: "Email", type: "text" },
    { name: "team", label: "Team", type: "enum", options: teamOptions },
  ],
  actions: {
    changeTeam: {
      label: "Change team",
      fields: ["team"],
      run: ({ id }, { team }) => api.staff.update(id, { team }),
    },
  },
});

// Registered once, in <BlocksProvider resources={[staff]}>

function Demo() {
  return (
    <ResourcePage resource="staff" id="stf_3">
      <RecordDetails fields={["email", "team"]} />
    </ResourcePage>
  );
}
`;

function Demo() {
	return (
		<ResourcePage resource="staff" id="stf_3">
			<RecordDetails fields={["email", "team"]} />
		</ResourcePage>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
