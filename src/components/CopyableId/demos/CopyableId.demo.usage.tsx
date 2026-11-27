import type { MantineDemo } from "@mantinex/demo";
import { CopyableId, type CopyableIdProps } from "../CopyableId";

const code = `
import { CopyableId } from "mantine-blocks";

function Demo() {
  return <CopyableId{{props}} />;
}
`;

function Demo(props: Partial<CopyableIdProps>) {
	return <CopyableId value="cus_8f2KqL" {...props} />;
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	centered: true,
	controls: [
		{ prop: "value", type: "string", initialValue: "cus_8f2KqL", libraryValue: null },
		{ prop: "size", type: "size", initialValue: "sm", libraryValue: "sm" },
		{ prop: "withTooltip", type: "boolean", initialValue: true, libraryValue: true },
	],
};
