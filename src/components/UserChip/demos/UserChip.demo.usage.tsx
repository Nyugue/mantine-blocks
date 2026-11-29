import type { MantineDemo } from "@mantinex/demo";
import { UserChip, type UserChipProps } from "../UserChip";

const code = `
import { UserChip } from "mantine-blocks";

function Demo() {
  return <UserChip user={{ name: "Ada Moreau", email: "ada@example.com" }}{{props}} />;
}
`;

function Demo(props: Partial<UserChipProps>) {
	return <UserChip user={{ name: "Ada Moreau", email: "ada@example.com" }} {...props} />;
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	centered: true,
	controls: [
		{ prop: "withEmail", type: "boolean", initialValue: true, libraryValue: false },
		{ prop: "size", type: "size", initialValue: "sm", libraryValue: "sm" },
	],
};
