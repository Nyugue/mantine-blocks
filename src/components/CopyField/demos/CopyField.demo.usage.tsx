import type { MantineDemo } from "@mantinex/demo";
import { CopyField, type CopyFieldProps } from "../CopyField";

const code = `
import { CopyField } from "mantine-blocks";

function Demo() {
  return <CopyField value="sk_live_51Hx8f2KqLmN0pQrStUv"{{props}} />;
}
`;

function Demo(props: Partial<CopyFieldProps>) {
	return <CopyField value="sk_live_51Hx8f2KqLmN0pQrStUv" w={320} {...props} />;
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	centered: true,
	controls: [
		{ prop: "label", type: "string", initialValue: "API key", libraryValue: null },
		{ prop: "monospace", type: "boolean", initialValue: true, libraryValue: true },
	],
};
