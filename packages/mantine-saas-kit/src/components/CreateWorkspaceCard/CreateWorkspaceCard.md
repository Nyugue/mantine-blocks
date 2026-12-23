# CreateWorkspaceCard

<!-- description: Asks for the name of a new workspace, after a sign-up or from WorkspacePicker -->

```tsx
import { CreateWorkspaceCard } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from CreateWorkspaceCard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                 | Type                                         | Default                            | Description                                                                                                                               |
| -------------------- | -------------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `children`           | `React.ReactNode`                            |                                    | Shown after the name and before the button, such as the app's own fields, whose state the app holds. `onSubmit` may throw to refuse them. |
| `defaultName`        | `string`                                     |                                    | The name the field starts with, such as the company's from the user's email                                                               |
| `description`        | `React.ReactNode`                            |                                    |                                                                                                                                           |
| `errorMessage`       | `React.ReactNode`                            | `"That didn't work. Try again."`   | Shown when `onSubmit` throws something other than an Error                                                                                |
| `missingNameMessage` | `React.ReactNode`                            | `"Enter a name for the workspace"` |                                                                                                                                           |
| `nameLabel`          | `string`                                     | `"Workspace name"`                 |                                                                                                                                           |
| `namePlaceholder`    | `string`                                     |                                    | In the empty name, such as "Acme"                                                                                                         |
| `onSubmit`           | `(values: CreateWorkspaceValues) => unknown` | required                           | Creates the workspace. It may be async: the button stays pending and the card shows the error if it throws.                               |
| `submitLabel`        | `string`                                     | `"Create workspace"`               |                                                                                                                                           |
| `title`              | `React.ReactNode`                            | `"Create a workspace"`             |                                                                                                                                           |
| `workspacesHref`     | `string`                                     |                                    | Shows a link back to the user's workspaces, through the provider's `linkComponent`                                                        |
| `workspacesLabel`    | `string`                                     | `"Back to your workspaces"`        |                                                                                                                                           |

<!-- props:end -->

## Styles API

| Selector      | Element                                           |
| ------------- | ------------------------------------------------- |
| `root`        | The card, a form                                  |
| `inner`       | The stack of the header, the field and the button |
| `header`      | The title and the description                     |
| `title`       | The heading                                       |
| `description` | The text under the heading                        |
| `error`       | The error message                                 |
