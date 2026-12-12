import type { MantineDemo } from "@mantinex/demo";
import { attributes, localeControl } from "../../../../../../docs/demoCode";
import { NumberText, type NumberTextProps } from "../NumberText";

const code = (props: Record<string, unknown>) => `
import { NumberText } from "mantine-blocks";

function Demo() {
  return <NumberText${attributes(props, ["value"])} />;
}
`;

function Demo({ value, ...props }: Partial<Omit<NumberTextProps, "value">> & { value?: string }) {
	return <NumberText value={Number(value ?? 1234567)} {...props} locale={props.locale || undefined} />;
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	centered: true,
	controls: [
		{ prop: "value", type: "string", initialValue: "1234567", libraryValue: null },
		{ prop: "compact", type: "boolean", initialValue: false, libraryValue: false },
		localeControl,
	],
};
