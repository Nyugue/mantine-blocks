import type { MantineDemo } from "@mantinex/demo";
import { UsageMeter, type UsageMeterProps } from "../UsageMeter";

const code = `
import { UsageMeter } from "mantine-saas-kit";

function Demo() {
  return <UsageMeter{{props}} />;
}
`;

function Demo(props: Partial<UsageMeterProps>) {
	return <UsageMeter label="API calls this month" used={9240} {...props} />;
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	maxWidth: 420,
	controls: [
		{ prop: "label", type: "string", initialValue: "API calls this month", libraryValue: null },
		{ prop: "description", type: "string", initialValue: "", libraryValue: "" },
		{ prop: "used", type: "number", initialValue: 9240, libraryValue: null, min: 0, max: 15000, step: 10 },
		{ prop: "limit", type: "number", initialValue: 10000, libraryValue: null, min: 1000, max: 15000, step: 1000 },
		{ prop: "warnAt", type: "number", initialValue: 0.8, libraryValue: 0.8, min: 0, max: 1, step: 0.1 },
		{ prop: "compact", type: "boolean", initialValue: false, libraryValue: false },
	],
};
