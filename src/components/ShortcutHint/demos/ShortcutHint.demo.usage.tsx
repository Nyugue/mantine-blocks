import type { MantineDemo } from "@mantinex/demo";
import { ShortcutHint, type ShortcutHintProps } from "../ShortcutHint";

const code = `
import { ShortcutHint } from "mantine-blocks";

function Demo() {
  return <ShortcutHint{{props}} />;
}
`;

function Demo(props: Partial<ShortcutHintProps>) {
	return <ShortcutHint keys="mod+K" {...props} />;
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	centered: true,
	controls: [
		{ prop: "keys", type: "string", initialValue: "mod+K", libraryValue: null },
		{ prop: "size", type: "size", initialValue: "xs", libraryValue: "xs" },
	],
};
