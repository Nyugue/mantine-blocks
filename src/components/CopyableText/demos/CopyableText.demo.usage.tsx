import type { MantineDemo } from "@mantinex/demo";
import { CopyableText, type CopyableTextProps } from "../CopyableText";

const code = `
import { CopyableText } from "mantine-blocks";

function Demo() {
  return <CopyableText{{props}} />;
}
`;

function Demo(props: Partial<CopyableTextProps>) {
	return <CopyableText value="cus_8f2KqL" {...props} />;
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	centered: true,
	controls: [
		{ prop: "value", type: "string", initialValue: "cus_8f2KqL", libraryValue: null },
		{ prop: "size", type: "size", initialValue: "sm", libraryValue: "sm" },
		{ prop: "monospace", type: "boolean", initialValue: false, libraryValue: false },
		{ prop: "withTooltip", type: "boolean", initialValue: true, libraryValue: true },
	],
};
