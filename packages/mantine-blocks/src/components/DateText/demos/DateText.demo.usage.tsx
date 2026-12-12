import type { MantineDemo } from "@mantinex/demo";
import { attributes, localeControl } from "../../../../../../docs/demoCode";
import { DateText, type DateTextProps } from "../DateText";

const code = (props: Record<string, unknown>) => `
import { DateText } from "mantine-blocks";

function Demo() {
  return <DateText${attributes(props)} />;
}
`;

function Demo(props: Partial<DateTextProps>) {
	return <DateText value="2026-11-28T09:30:00Z" {...props} locale={props.locale || undefined} />;
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	centered: true,
	controls: [
		{ prop: "value", type: "string", initialValue: "2026-11-28T09:30:00Z", libraryValue: null },
		{ prop: "format", type: "select", initialValue: "date", libraryValue: "date", data: ["date", "datetime", "time"] },
		localeControl,
	],
};
