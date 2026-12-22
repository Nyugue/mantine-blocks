# WorkspacePicker

<!-- description: The page after signing in for someone in several workspaces, to open one or create one -->

```tsx
import { WorkspacePicker } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from WorkspacePicker.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                      | Default                          | Description                                                                                                                           |
| ------------------- | ------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `createHref`        | `string`                  |                                  | Adds a "Create a workspace" row that links to it, through the provider's `linkComponent`                                              |
| `createLabel`       | `string`                  | `"Create a workspace"`           |                                                                                                                                       |
| `description`       | `React.ReactNode`         |                                  |                                                                                                                                       |
| `email`             | `string`                  |                                  | The account that is signed in                                                                                                         |
| `errorMessage`      | `React.ReactNode`         | `"That didn't work. Try again."` | Shown when a callback throws something other than an Error                                                                            |
| `name`              | `string`                  |                                  | The signed-in user's name, shown over `email` and in the avatar's initials                                                            |
| `nothingFoundLabel` | `string`                  | `"No workspace matches"`         |                                                                                                                                       |
| `onCreate`          | `() => void`              |                                  | Adds a "Create a workspace" row that runs it, such as opening a form                                                                  |
| `onPick`            | `(id: string) => unknown` | required                         | Opens the picked workspace's id. It may be async: its row shows a loader, the others wait, and the card shows the error if it throws. |
| `onSignOut`         | `() => unknown`           |                                  | Adds a link to sign out and use another account. It may be async: the rows wait and the card shows the error if it throws.            |
| `searchable`        | `boolean`                 | `true from 8 workspaces`         | Adds a search box over the workspaces                                                                                                 |
| `searchPlaceholder` | `string`                  | `"Search workspaces"`            |                                                                                                                                       |
| `signOutLabel`      | `string`                  | `"Use another account"`          |                                                                                                                                       |
| `title`             | `React.ReactNode`         | `"Pick a workspace"`             |                                                                                                                                       |
| `workspaces`        | `EntityOption[]`          | required                         | The workspaces the user belongs to, each a row                                                                                        |

<!-- props:end -->

## Styles API

| Selector      | Element                                                           |
| ------------- | ----------------------------------------------------------------- |
| `root`        | The card, a form                                                  |
| `inner`       | The stack of the header, the workspaces and the account           |
| `header`      | The title and the description                                     |
| `title`       | The heading                                                       |
| `description` | The text under the heading                                        |
| `error`       | The error message                                                 |
| `workspaces`  | The list of workspaces and the row to create one                  |
| `workspace`   | A workspace's row, a `NavLink`                                    |
| `logo`        | A workspace's logo, and the icon of the row to create one         |
| `create`      | The row to create a workspace, a `NavLink`                        |
| `account`     | The account that is signed in and the link to use another account |
| `signOut`     | The link to use another account                                   |
