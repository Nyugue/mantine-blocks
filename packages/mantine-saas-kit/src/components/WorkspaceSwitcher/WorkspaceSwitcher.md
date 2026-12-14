# WorkspaceSwitcher

<!-- description: Switches between the workspaces a user belongs to, with a way to create one, for the switcher slot of AppFrame -->

```tsx
import { WorkspaceSwitcher } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from WorkspaceSwitcher.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                         | Default                          | Description                                                                                                                             |
| ------------------- | ---------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `collapsed`         | `boolean`                    |                                  | Shows the avatar only, as `AppFrame` does while its sidebar is collapsed                                                                |
| `createLabel`       | `string`                     | `"Create a workspace"`           |                                                                                                                                         |
| `defaultValue`      | `string \| null`             |                                  |                                                                                                                                         |
| `errorMessage`      | `React.ReactNode`            | `"That didn't work. Try again."` | Shown when `onChange` throws something other than an Error                                                                              |
| `label`             | `string`                     | `"Workspaces"`                   | Names the list of workspaces for screen readers                                                                                         |
| `nothingFoundLabel` | `string`                     | `"No workspace matches"`         |                                                                                                                                         |
| `onChange`          | `(value: string) => unknown` |                                  | Switches to the picked workspace. It may be async: the list stays open and pending until it resolves, and shows the error if it throws. |
| `onCreate`          | `() => void`                 |                                  | Adds a "Create a workspace" entry at the end of the list, which runs it                                                                 |
| `placeholder`       | `string`                     | `"Pick a workspace"`             | Shown while no workspace is picked                                                                                                      |
| `searchable`        | `boolean`                    | `true from 8 workspaces`         | Adds a search box over the list                                                                                                         |
| `searchPlaceholder` | `string`                     | `"Search workspaces"`            |                                                                                                                                         |
| `value`             | `string \| null`             |                                  | The current workspace's id                                                                                                              |
| `workspaces`        | `EntityOption[]`             | required                         | The workspaces the user belongs to                                                                                                      |

<!-- props:end -->

## Styles API

| Selector | Element                                |
| -------- | -------------------------------------- |
| `root`   | The button that opens the list         |
| `label`  | The workspace's name                   |
| `icon`   | The icon after the name                |
| `error`  | The error of a switch that didn't work |
