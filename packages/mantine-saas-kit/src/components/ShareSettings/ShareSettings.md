# ShareSettings

<!-- description: A workspace's sharing policy: who can share, whether links can be public, and who can open a new record, each saved as it changes -->

```tsx
import { ShareSettings } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ShareSettings.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                       | Type                                     | Default                                                                                                         | Description                                                                                                                                             |
| -------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defaultAccessDescription` | `React.ReactNode`                        | `"Who can open a new record until someone shares it further."`                                                  |                                                                                                                                                         |
| `defaultAccessLabel`       | `string`                                 | `"Access to new records"`                                                                                       |                                                                                                                                                         |
| `defaultAccessLabels`      | `Record<GeneralAccess, string>`          | `{ restricted: "Only people with access", workspace: "Anyone in the workspace", link: "Anyone with the link" }` |                                                                                                                                                         |
| `defaultValue`             | `ShareSettingsValue`                     |                                                                                                                 |                                                                                                                                                         |
| `errorMessage`             | `React.ReactNode`                        | `"That didn't work. Try again."`                                                                                | Shown when `onChange` throws something other than an Error                                                                                              |
| `onChange`                 | `(value: ShareSettingsValue) => unknown` |                                                                                                                 | Saves the settings after each change. It may be async: the field shows its new value and stays pending, and goes back and shows the error if it throws. |
| `publicLinksDescription`   | `React.ReactNode`                        | `"Anyone on the internet with the link can open a record shared this way."`                                     |                                                                                                                                                         |
| `publicLinksLabel`         | `string`                                 | `"Public links"`                                                                                                |                                                                                                                                                         |
| `readOnly`                 | `boolean`                                |                                                                                                                 |                                                                                                                                                         |
| `sharersLabel`             | `string`                                 | `"Who can share"`                                                                                               |                                                                                                                                                         |
| `sharersLabels`            | `Record<"members" \| "admins", string>`  | `{ members: "Every member", admins: "Admins only" }`                                                            |                                                                                                                                                         |
| `value`                    | `ShareSettingsValue`                     |                                                                                                                 |                                                                                                                                                         |

<!-- props:end -->

## Styles API

| Selector        | Element                                |
| --------------- | -------------------------------------- |
| `root`          | The wrapper                            |
| `sharers`       | The choice of who can share            |
| `publicLinks`   | The switch for public links            |
| `defaultAccess` | The access to new records              |
| `error`         | The error of a change that didn't work |
