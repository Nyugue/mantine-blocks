# StepGraph

<!-- description: The steps of a workflow as a graph, coloured by how far a run got -->

```tsx
import { StepGraph } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from StepGraph.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                                 | Default                      | Description                                                                                                                                  |
| ----------------- | ------------------------------------ | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `direction`       | `"right" \| "down"`                  | `"down"`                     | Which way the steps flow                                                                                                                     |
| `edges`           | `StepGraphEdge[]`                    | required                     |                                                                                                                                              |
| `fitLabel`        | `string`                             | `"Fit in view"`              |                                                                                                                                              |
| `nodes`           | `StepGraphNode[]`                    | required                     |                                                                                                                                              |
| `nodeSize`        | `{ width: number; height: number; }` | `{ width: 180, height: 56 }` | A step's size in pixels                                                                                                                      |
| `onNodeClick`     | `(node: StepGraphNode) => void`      |                              | Makes each step a button                                                                                                                     |
| `statusNamespace` | `string`                             |                              | Group of statuses in `BlocksProvider`'s `statuses` that colours each step by its `status`                                                    |
| `withControls`    | `boolean`                            | `true`                       | Buttons to zoom and to fit the graph in view, with dragging to pan and pinching to zoom. Without them the graph stays still and shows whole. |
| `zoomInLabel`     | `string`                             | `"Zoom in"`                  |                                                                                                                                              |
| `zoomOutLabel`    | `string`                             | `"Zoom out"`                 |                                                                                                                                              |

<!-- props:end -->
