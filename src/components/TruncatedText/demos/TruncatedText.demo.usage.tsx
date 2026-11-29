import type { MantineDemo } from "@mantinex/demo";
import { TruncatedText, type TruncatedTextProps } from "../TruncatedText";

const code = `
import { TruncatedText } from "mantine-blocks";

function Demo() {
  return <TruncatedText maw={200}{{props}} />;
}
`;

function Demo(props: Partial<TruncatedTextProps>) {
	return <TruncatedText value="evt_1Px8f2KqLmN0pQrStUvWxYz9" maw={200} {...props} />;
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	centered: true,
	controls: [
		{ prop: "value", type: "string", initialValue: "evt_1Px8f2KqLmN0pQrStUvWxYz9", libraryValue: null },
		{ prop: "mode", type: "select", initialValue: "middle", libraryValue: "end", data: ["end", "middle"] },
		{ prop: "copyable", type: "boolean", initialValue: true, libraryValue: false },
	],
};
