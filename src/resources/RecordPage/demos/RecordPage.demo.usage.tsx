import type { MantineDemo } from "@mantinex/demo";
import { RecordDetails } from "../../../components/RecordDetails/RecordDetails";
import { RecordPage } from "../RecordPage";

const code = `
import { defineResource, RecordDetails, RecordPage } from "mantine-blocks";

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
    <RecordPage resource="staff" id="stf_3">
      <RecordDetails fields={["email", "team"]} />
    </RecordPage>
  );
}
`;

function Demo() {
	return (
		<RecordPage resource="staff" id="stf_3">
			<RecordDetails fields={["email", "team"]} />
		</RecordPage>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
