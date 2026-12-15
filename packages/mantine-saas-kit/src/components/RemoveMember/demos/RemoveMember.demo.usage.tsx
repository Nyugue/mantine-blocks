import { Button } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import type { WorkspaceMember } from "../../../shared/members";
import { RemoveMember, type RemoveMemberDetails } from "../RemoveMember";

const chen: WorkspaceMember = {
	id: "usr_3",
	user: { name: "Chen Wei", email: "chen@example.com" },
	role: "member",
	status: "active",
};

const members: WorkspaceMember[] = [
	{ id: "usr_1", user: { name: "Ada Moreau", email: "ada@example.com" }, role: "owner", status: "active" },
	{ id: "usr_2", user: { name: "Bilal Haddad", email: "bilal@example.com" }, role: "viewer", status: "active" },
	chen,
	{ id: "usr_4", user: { name: "Dana Okafor", email: "dana@example.com" }, role: "member", status: "suspended" },
];

const remove = ({ transferTo }: RemoveMemberDetails) =>
	new Promise<void>((resolve, reject) =>
		setTimeout(
			() =>
				transferTo === "usr_2"
					? reject(new Error("Viewers can't own reports. Pick someone else, or change Bilal's role first."))
					: resolve(),
			800,
		),
	);

function Demo() {
	return (
		<RemoveMember member={chen} transferTo={members.filter((other) => other.status === "active")} onRemove={remove}>
			<Button color="danger" variant="light">
				Remove Chen Wei
			</Button>
		</RemoveMember>
	);
}

const code = `
import { Button } from "@mantine/core";
import { RemoveMember, type RemoveMemberDetails, type WorkspaceMember } from "mantine-saas-kit";

const chen: WorkspaceMember = {
  id: "usr_3",
  user: { name: "Chen Wei", email: "chen@example.com" },
  role: "member",
  status: "active",
};

const members: WorkspaceMember[] = [
  { id: "usr_1", user: { name: "Ada Moreau", email: "ada@example.com" }, role: "owner", status: "active" },
  { id: "usr_2", user: { name: "Bilal Haddad", email: "bilal@example.com" }, role: "viewer", status: "active" },
  chen,
  { id: "usr_4", user: { name: "Dana Okafor", email: "dana@example.com" }, role: "member", status: "suspended" },
];

// Handing the work to Bilal fails, to show the error
const remove = ({ transferTo }: RemoveMemberDetails) =>
  new Promise<void>((resolve, reject) =>
    setTimeout(
      () =>
        transferTo === "usr_2"
          ? reject(new Error("Viewers can't own reports. Pick someone else, or change Bilal's role first."))
          : resolve(),
      800,
    ),
  );

function Demo() {
  return (
    <RemoveMember
      member={chen}
      transferTo={members.filter((other) => other.status === "active")}
      onRemove={remove}
    >
      <Button color="danger" variant="light">
        Remove Chen Wei
      </Button>
    </RemoveMember>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
