# PersonalDataSection

<!-- description: The privacy part of account settings: request an export of your data, download it once it's ready, and delete your account after typing your email -->

```tsx
import { PersonalDataSection } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from PersonalDataSection.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                 | Type                                                                       | Default                                                                               | Description                                                                                                                                                         |
| -------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dataExport`         | `PersonalDataExport \| null`                                               |                                                                                       | The export being prepared or ready to download, and `null` while there's none. Without it, the section shows the export as being prepared once `onExport` resolves. |
| `deleteConfirmProps` | `Partial<Omit<ConfirmActionProps, "children" \| "onConfirm" \| "phrase">>` |                                                                                       | Props of the deletion's `ConfirmAction`, such as `disabledReason` while the user still owns a workspace, or its `phraseLabel`                                       |
| `deleteConsequence`  | `React.ReactNode`                                                          | `"This can't be undone. You'll be signed out everywhere."`                            | In the confirmation                                                                                                                                                 |
| `deleteDescription`  | `React.ReactNode`                                                          | `"Your profile, sessions and sign-in methods are deleted for good."`                  |                                                                                                                                                                     |
| `deleteLabel`        | `string`                                                                   | `"Delete account"`                                                                    | The deletion's title, its button and its confirmation                                                                                                               |
| `downloadLabel`      | `string`                                                                   | `"Download export"`                                                                   |                                                                                                                                                                     |
| `email`              | `string`                                                                   | required                                                                              | The user's email, which they type to confirm the deletion                                                                                                           |
| `errorMessage`       | `React.ReactNode`                                                          | `"That didn't work. Try again."`                                                      | Shown when a callback throws something other than an Error                                                                                                          |
| `expiresLabel`       | `(date: string) => string`                                                 | `` (date) => `Expires on ${date}` ``                                                  | Beside the size of an export that expires                                                                                                                           |
| `exportDescription`  | `React.ReactNode`                                                          | `"Get a copy of everything in your account."`                                         |                                                                                                                                                                     |
| `exportLabel`        | `string`                                                                   | `"Export data"`                                                                       | The export's title and its button                                                                                                                                   |
| `onDelete`           | `() => unknown`                                                            |                                                                                       | Adds the deletion, which asks the user to type their email first. It may be async: the confirmation stays open and shows the error if it throws.                    |
| `onExport`           | `() => unknown`                                                            |                                                                                       | Adds the export, and requests one. It may be async: the button stays pending and the section shows the error if it throws.                                          |
| `preparingMessage`   | `(email: string) => ReactNode`                                             | `` (email) => `We're preparing your export. We'll email ${email} when it's ready.` `` | Instead of the description while the export is being prepared                                                                                                       |

<!-- props:end -->

## Styles API

| Selector   | Element                                  |
| ---------- | ---------------------------------------- |
| `root`     | The wrapper                              |
| `export`   | The row that exports the data            |
| `progress` | The progress of an export being prepared |
| `error`    | The error of an export that didn't work  |
| `deletion` | The row that deletes the account         |
