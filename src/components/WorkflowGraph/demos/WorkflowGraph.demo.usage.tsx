import type { MantineDemo } from "@mantinex/demo";
import { type StateExecution, type WorkflowDefinition, WorkflowGraph, type WorkflowGraphProps } from "../WorkflowGraph";

const code = `
import { type StateExecution, type WorkflowDefinition, WorkflowGraph } from "mantine-blocks";

const definition: WorkflowDefinition = {
	startAt: "ChargeCard",
	states: {
		ChargeCard: {
			type: "task",
			next: "IsPaid",
			catch: [{ errorEquals: ["States.Timeout"], next: "NotifyBilling" }],
		},
		IsPaid: {
			type: "choice",
			choices: [{ next: "SendReceipt", comment: "$.paid" }],
			default: "WaitThreeDays",
		},
		WaitThreeDays: { type: "wait", next: "ChargeCard" },
		SendReceipt: { type: "task", end: true },
		NotifyBilling: { type: "fail" },
	},
};

const executions: StateExecution[] = [
	{ state: "ChargeCard", status: "completed" },
	{ state: "IsPaid", status: "completed" },
	{ state: "WaitThreeDays", status: "completed" },
	{ state: "ChargeCard", status: "completed" },
	{ state: "IsPaid", status: "completed" },
	{ state: "SendReceipt", status: "running" },
];

function Demo() {
	return <WorkflowGraph definition={definition} executions={executions}{{props}} />;
}
`;

const definition: WorkflowDefinition = {
	startAt: "ChargeCard",
	states: {
		ChargeCard: {
			type: "task",
			next: "IsPaid",
			catch: [{ errorEquals: ["States.Timeout"], next: "NotifyBilling" }],
		},
		IsPaid: {
			type: "choice",
			choices: [{ next: "SendReceipt", comment: "$.paid" }],
			default: "WaitThreeDays",
		},
		WaitThreeDays: { type: "wait", next: "ChargeCard" },
		SendReceipt: { type: "task", end: true },
		NotifyBilling: { type: "fail" },
	},
};

const executions: StateExecution[] = [
	{ state: "ChargeCard", status: "completed" },
	{ state: "IsPaid", status: "completed" },
	{ state: "WaitThreeDays", status: "completed" },
	{ state: "ChargeCard", status: "completed" },
	{ state: "IsPaid", status: "completed" },
	{ state: "SendReceipt", status: "running" },
];

function Demo(props: Partial<WorkflowGraphProps>) {
	return <WorkflowGraph definition={definition} executions={executions} {...props} />;
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	controls: [
		{ prop: "direction", type: "segmented", initialValue: "down", libraryValue: "down", data: ["down", "right"] },
		{ prop: "withControls", type: "boolean", initialValue: true, libraryValue: true },
	],
};
