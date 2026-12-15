import { type Factory, factory, useProps } from "@mantine/core";
import { humanize } from "../../core/filters";
import {
	StepGraph,
	type StepGraphEdge,
	type StepGraphNode,
	type StepGraphNodeType,
	type StepGraphProps,
} from "../StepGraph/StepGraph";

export interface WorkflowState {
	/** Such as "task", "choice", "wait", "pass", "parallel", "map", "succeed" or "fail" */
	type: string;
	next?: string;
	end?: boolean;
	/** A choice's rules. A rule's `comment` labels its edge. */
	choices?: { next: string; comment?: string }[];
	/** Where a choice goes when no rule matches */
	default?: string;
	/** Where the state goes on an error, drawn as a danger edge labelled with the errors */
	catch?: { errorEquals: string[]; next: string }[];
}

export interface WorkflowDefinition {
	startAt: string;
	states: Record<string, WorkflowState>;
}

export interface StateExecution {
	/** The state's name in the definition */
	state: string;
	status: string;
}

export interface WorkflowGraphProps extends Omit<StepGraphProps, "nodes" | "edges" | "onNodeClick"> {
	/** A state machine shaped as Amazon States Language with camelCase keys and lowercase types: `startAt` and `states` */
	definition: WorkflowDefinition;
	/** What a run went through, in order. A state takes its last status, and the edges the run didn't take are dashed. */
	executions?: StateExecution[];
	/** Makes each state a button */
	onStateClick?: (name: string, state: WorkflowState) => void;
	/** Shown in the states, by name @default the name in words */
	stateLabels?: Record<string, string>;
	/** Labels a choice's default edge @default "Default" */
	defaultLabel?: string;
}

export type WorkflowGraphFactory = Factory<{
	props: WorkflowGraphProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	statusNamespace: "step",
	defaultLabel: "Default",
} satisfies Partial<WorkflowGraphProps>;

const noExecutions: StateExecution[] = [];
const noLabels: Record<string, string> = {};

function typeOf(name: string, state: WorkflowState, startAt: string): StepGraphNodeType {
	if (state.type === "choice") {
		return "condition";
	}

	if (state.type === "wait") {
		return "wait";
	}

	if (state.end || state.type === "succeed" || state.type === "fail") {
		return "end";
	}

	return name === startAt ? "start" : "step";
}

function translate(
	{ startAt, states }: WorkflowDefinition,
	executions: StateExecution[],
	defaultLabel: string,
	stateLabels: Record<string, string>,
) {
	const statuses = new Map(executions.map(({ state, status }) => [state, status]));
	const taken = new Set(executions.slice(1).map(({ state }, index) => `${executions[index]?.state}\n${state}`));
	const ran = executions.length > 0;

	const nodes: StepGraphNode[] = Object.entries(states).map(([name, state]) => ({
		id: name,
		label: stateLabels[name] ?? humanize(name),
		type: typeOf(name, state, startAt),
		status: statuses.get(name),
	}));

	const edges: StepGraphEdge[] = Object.entries(states).flatMap(([name, state]) =>
		[
			state.next !== undefined && { to: state.next },
			...(state.choices ?? []).map((rule) => ({ to: rule.next, label: rule.comment })),
			state.default !== undefined && { to: state.default, label: defaultLabel },
			...(state.catch ?? []).map((rule) => ({ to: rule.next, label: rule.errorEquals.join(", "), color: "danger" })),
		]
			.filter((edge) => edge !== false)
			.map((edge) => ({ from: name, ...edge, traversed: ran ? taken.has(`${name}\n${edge.to}`) : undefined })),
	);

	return { nodes, edges };
}

export const WorkflowGraph = factory<WorkflowGraphFactory>((_props) => {
	"use memo";

	const {
		definition,
		executions = noExecutions,
		onStateClick,
		stateLabels = noLabels,
		defaultLabel,
		...others
	} = useProps("WorkflowGraph", defaultProps, _props);

	const { nodes, edges } = translate(definition, executions, defaultLabel, stateLabels);

	return (
		<StepGraph
			nodes={nodes}
			edges={edges}
			onNodeClick={
				onStateClick &&
				(({ id }) => {
					const state = definition.states[id];

					if (state) {
						onStateClick(id, state);
					}
				})
			}
			{...others}
		/>
	);
});

WorkflowGraph.displayName = "mantine-blocks/WorkflowGraph";
