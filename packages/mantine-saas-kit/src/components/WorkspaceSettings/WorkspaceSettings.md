# WorkspaceSettings

<!-- description: A workspace's general settings: its logo, to upload or remove, its name and its URL slug, saved together, and deleting the workspace after typing its name -->

```tsx
import { WorkspaceSettings } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from WorkspaceSettings.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                 | Type                                                                       | Default                                                                   | Description                                                                                                                                                                   |
| -------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defaultValues`      | `WorkspaceValues`                                                          |                                                                           | The saved settings, which the fields start with. A `Workspace` fits.                                                                                                          |
| `deleteConfirmProps` | `Partial<Omit<ConfirmActionProps, "children" \| "onConfirm" \| "phrase">>` |                                                                           | Props of the deletion's `ConfirmAction`, such as `disabledReason` or its `phraseLabel`                                                                                        |
| `deleteConsequence`  | `React.ReactNode`                                                          | `"This can't be undone."`                                                 | In the confirmation                                                                                                                                                           |
| `deleteDescription`  | `React.ReactNode`                                                          | `"The workspace, its data and its members' access are deleted for good."` |                                                                                                                                                                               |
| `deleteLabel`        | `string`                                                                   | `"Delete workspace"`                                                      | The deletion's title, its button and its confirmation                                                                                                                         |
| `errorMessage`       | `React.ReactNode`                                                          | `"That didn't work. Try again."`                                          | Shown when a callback throws something other than an Error                                                                                                                    |
| `invalidSlugMessage` | `React.ReactNode`                                                          | `"Use lowercase letters, numbers and hyphens, such as my-team"`           |                                                                                                                                                                               |
| `logo`               | `string \| null`                                                           |                                                                           | URL of the workspace's logo, a `Workspace`'s `image`. Without it, the avatar shows the name's initials.                                                                       |
| `missingNameMessage` | `React.ReactNode`                                                          | `"Enter a name for the workspace"`                                        |                                                                                                                                                                               |
| `nameLabel`          | `string`                                                                   | `"Name"`                                                                  |                                                                                                                                                                               |
| `onDelete`           | `() => unknown`                                                            |                                                                           | Adds the deletion, which asks the user to type the workspace's name first. It may be async: the confirmation stays open and shows the error if it throws.                     |
| `onLogoChange`       | `(file: File \| null) => unknown`                                          |                                                                           | Adds buttons to upload a logo and, while there's one, to remove it, which passes `null`. It may be async: the button stays pending and the form shows the error if it throws. |
| `onSubmit`           | `(values: WorkspaceValues) => unknown`                                     | required                                                                  | Saves the settings. It may be async: the button stays pending and the form shows the error if it throws.                                                                      |
| `removeLabel`        | `string`                                                                   | `"Remove logo"`                                                           |                                                                                                                                                                               |
| `saveLabel`          | `string`                                                                   | `"Save"`                                                                  |                                                                                                                                                                               |
| `slugDescription`    | `(slug: string) => ReactNode`                                              |                                                                           | Under the slug field, from what's typed, such as the URL it gives                                                                                                             |
| `slugLabel`          | `string`                                                                   | `"URL"`                                                                   |                                                                                                                                                                               |
| `uploadLabel`        | `string`                                                                   | `"Upload a logo"`                                                         |                                                                                                                                                                               |
| `withSlug`           | `boolean`                                                                  | `false`                                                                   | Adds the field of the URL slug, which takes lowercase letters, digits and hyphens                                                                                             |

<!-- props:end -->

## Styles API

| Selector      | Element                                                |
| ------------- | ------------------------------------------------------ |
| `root`        | The wrapper                                            |
| `form`        | The form with the logo, the fields and the Save button |
| `logo`        | The logo and its buttons                               |
| `avatar`      | The logo itself                                        |
| `logoActions` | The buttons that upload and remove the logo            |
| `logoError`   | The error of a logo change that didn't work            |
| `fields`      | The name and the URL slug                              |
| `error`       | The error of a save that didn't work                   |
| `actions`     | The row of the Save button                             |
| `deletion`    | The row that deletes the workspace                     |
