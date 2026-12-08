# WorkflowGraph

<!-- description: A state machine shaped as Amazon States Language, drawn with what a run went through -->

```tsx
import { WorkflowGraph } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from WorkflowGraph.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                                           | Default                      | Description                                                                                                                                  |
| ----------------- | ---------------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `defaultLabel`    | `string`                                       | `"Default"`                  | Labels a choice's default edge                                                                                                               |
| `definition`      | `WorkflowDefinition`                           | required                     | A state machine shaped as Amazon States Language with camelCase keys and lowercase types: `startAt` and `states`                             |
| `direction`       | `"right" \| "down"`                            | `"down"`                     | Which way the steps flow                                                                                                                     |
| `executions`      | `StateExecution[]`                             |                              | What a run went through, in order. A state takes its last status, and the edges the run didn't take are dashed.                              |
| `fitLabel`        | `string`                                       | `"Fit in view"`              |                                                                                                                                              |
| `nodeSize`        | `{ width: number; height: number; }`           | `{ width: 180, height: 56 }` | A step's size in pixels                                                                                                                      |
| `onStateClick`    | `(name: string, state: WorkflowState) => void` |                              | Makes each state a button                                                                                                                    |
| `stateLabels`     | `Record<string, string>`                       | `the name in words`          | Shown in the states, by name                                                                                                                 |
| `statusNamespace` | `string`                                       |                              | Group of statuses in `BlocksProvider`'s `statuses` that colours each step by its `status`                                                    |
| `withControls`    | `boolean`                                      | `true`                       | Buttons to zoom and to fit the graph in view, with dragging to pan and pinching to zoom. Without them the graph stays still and shows whole. |
| `zoomInLabel`     | `string`                                       | `"Zoom in"`                  |                                                                                                                                              |
| `zoomOutLabel`    | `string`                                       | `"Zoom out"`                 |                                                                                                                                              |

<!-- props:end -->
