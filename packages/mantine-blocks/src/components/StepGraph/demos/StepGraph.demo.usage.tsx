import { Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { StepGraph, type StepGraphEdge, type StepGraphNode, type StepGraphProps } from "../StepGraph";

const code = `
import { Text } from "@mantine/core";
import { BlocksProvider, StepGraph, type StepGraphEdge, type StepGraphNode } from "mantine-blocks";
import { useState } from "react";

// In <BlocksProvider statuses={{ step: { completed: "success", running: "info", failed: "danger" } }}>

const nodes: StepGraphNode[] = [
  { id: "charge", label: "Charge the card", type: "start", status: "completed" },
  { id: "paid", label: "Paid?", type: "condition", status: "completed" },
  { id: "receipt", label: "Send the receipt", status: "running" },
  { id: "wait", label: "Wait 3 days", type: "wait" },
  { id: "retry", label: "Retry the charge" },
  { id: "done", label: "Done", type: "end" },
];

const edges: StepGraphEdge[] = [
  { from: "charge", to: "paid" },
  { from: "paid", to: "receipt", label: "yes" },
  { from: "paid", to: "wait", label: "no", traversed: false },
  { from: "wait", to: "retry", traversed: false },
  { from: "retry", to: "paid", traversed: false },
  { from: "receipt", to: "done", traversed: false },
];

function Demo() {
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <>
      <StepGraph{{props}}
        nodes={nodes}
        edges={edges}
        statusNamespace="step"
        onNodeClick={(node) => setPicked(node.id)}
      />
      <Text size="sm" c="dimmed" ta="center">
        {picked ? \`Picked: \${picked}\` : "Pick a step"}
      </Text>
    </>
  );
}
`;

const nodes: StepGraphNode[] = [
	{ id: "charge", label: "Charge the card", type: "start", status: "completed" },
	{ id: "paid", label: "Paid?", type: "condition", status: "completed" },
	{ id: "receipt", label: "Send the receipt", status: "running" },
	{ id: "wait", label: "Wait 3 days", type: "wait" },
	{ id: "retry", label: "Retry the charge" },
	{ id: "done", label: "Done", type: "end" },
];

const edges: StepGraphEdge[] = [
	{ from: "charge", to: "paid" },
	{ from: "paid", to: "receipt", label: "yes" },
	{ from: "paid", to: "wait", label: "no", traversed: false },
	{ from: "wait", to: "retry", traversed: false },
	{ from: "retry", to: "paid", traversed: false },
	{ from: "receipt", to: "done", traversed: false },
];

function Demo(props: Partial<StepGraphProps>) {
	const [picked, setPicked] = useState<string | null>(null);

	return (
		<>
			<StepGraph
				nodes={nodes}
				edges={edges}
				statusNamespace="step"
				onNodeClick={(node) => setPicked(node.id)}
				{...props}
			/>
			<Text size="sm" c="dimmed" ta="center">
				{picked ? `Picked: ${picked}` : "Pick a step"}
			</Text>
		</>
	);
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
