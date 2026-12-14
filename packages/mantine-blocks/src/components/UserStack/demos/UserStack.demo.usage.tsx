import type { MantineDemo } from "@mantinex/demo";
import { UserStack, type UserStackProps } from "../UserStack";

const code = `
import { UserStack } from "mantine-blocks";

const users = ["Ada Moreau", "Bilal Haddad", "Chen Wei", "Dana Okafor", "Emil Lindqvist"].map((name) => ({ name }));

function Demo() {
  return <UserStack users={users}{{props}} />;
}
`;

const users = ["Ada Moreau", "Bilal Haddad", "Chen Wei", "Dana Okafor", "Emil Lindqvist"].map((name) => ({ name }));

function Demo(props: Partial<UserStackProps>) {
	return <UserStack users={users} {...props} />;
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	centered: true,
	controls: [
		{ prop: "max", type: "number", initialValue: 3, libraryValue: 3, min: 1, max: 5 },
		{ prop: "size", type: "size", initialValue: "sm", libraryValue: "sm" },
	],
};
