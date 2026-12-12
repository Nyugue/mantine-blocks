import type { MantineDemo } from "@mantinex/demo";
import { attributes, localeControl } from "../../../../../../docs/demoCode";
import { PercentDelta, type PercentDeltaProps } from "../PercentDelta";

const code = (props: Record<string, unknown>) => `
import { PercentDelta } from "mantine-blocks";

function Demo() {
  return <PercentDelta${attributes(props, ["value"])} />;
}
`;

function Demo({ value, ...props }: Partial<Omit<PercentDeltaProps, "value">> & { value?: string }) {
	return <PercentDelta value={Number(value ?? 0.042)} {...props} locale={props.locale || undefined} />;
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	centered: true,
	controls: [
		{ prop: "value", type: "string", initialValue: "0.042", libraryValue: null },
		{ prop: "goodWhen", type: "select", initialValue: "up", libraryValue: "up", data: ["up", "down"] },
		localeControl,
	],
};
