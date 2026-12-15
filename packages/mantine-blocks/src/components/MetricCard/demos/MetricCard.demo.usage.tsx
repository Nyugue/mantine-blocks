import type { MantineDemo } from "@mantinex/demo";
import { MetricCard, type MetricCardProps } from "../MetricCard";

const code = `
import { MetricCard } from "mantine-blocks";

const revenue = [
  { name: "Nov 2", value: 98000 },
  { name: "Nov 9", value: 121000 },
  { name: "Nov 16", value: 109000 },
  { name: "Nov 23", value: 152000 },
  { name: "Nov 30", value: 174000 },
];

function Demo() {
  return <MetricCard{{props}} data={revenue} previous={155000} />;
}
`;

const revenue = [
	{ name: "Nov 2", value: 98000 },
	{ name: "Nov 9", value: 121000 },
	{ name: "Nov 16", value: 109000 },
	{ name: "Nov 23", value: 152000 },
	{ name: "Nov 30", value: 174000 },
];

function Demo(props: Partial<MetricCardProps>) {
	return <MetricCard label="Revenue" {...props} data={revenue} previous={155000} />;
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	maxWidth: 320,
	controls: [
		{ prop: "label", type: "string", initialValue: "Revenue", libraryValue: null },
		{ prop: "format", type: "segmented", initialValue: "money", libraryValue: "number", data: ["number", "money"] },
		{ prop: "aggregate", type: "segmented", initialValue: "last", libraryValue: "last", data: ["last", "sum"] },
		{ prop: "withSparkline", type: "boolean", initialValue: true, libraryValue: false },
		{ prop: "deltaLabel", type: "string", initialValue: "vs previous week", libraryValue: "" },
		{ prop: "goodWhen", type: "segmented", initialValue: "up", libraryValue: "up", data: ["up", "down"] },
		{ prop: "loading", type: "boolean", initialValue: false, libraryValue: false },
		{ prop: "withBorder", type: "boolean", initialValue: true, libraryValue: true },
	],
};
