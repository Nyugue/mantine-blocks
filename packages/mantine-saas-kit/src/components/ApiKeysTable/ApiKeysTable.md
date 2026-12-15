# ApiKeysTable

<!-- description: A workspace's API keys, with what each can reach and when it was last used, and a button to revoke it -->

```tsx
import { ApiKeysTable } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ApiKeysTable.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                                                                | Default                                                     | Description                                                                                                                                                               |
| ------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `access`            | `ActionAccess \| ((action: "revoke", key: ApiKey) => ActionAccess)` |                                                             | Whether the user may revoke keys, for all of them or each key                                                                                                             |
| `accessLabel`       | `string`                                                            | `"Access"`                                                  |                                                                                                                                                                           |
| `actionsLabel`      | `string`                                                            | `"Actions"`                                                 | Accessible name of the actions column                                                                                                                                     |
| `createdLabel`      | `string`                                                            | `"Created"`                                                 |                                                                                                                                                                           |
| `detailsTitle`      | `(record: ApiKey) => ReactNode`                                     | `the first column's value`                                  | Heads the drawer                                                                                                                                                          |
| `errorMessage`      | `React.ReactNode`                                                   | `"That didn't work. Try again."`                            | Shown when an action throws something other than an Error                                                                                                                 |
| `inlineRowActions`  | `number`                                                            | `3`                                                         | How many actions a row shows as buttons. When a row on the page has more, every row shows one menu of all its actions.                                                    |
| `keys`              | `ApiKey[]`                                                          | required                                                    |                                                                                                                                                                           |
| `lastUsedLabel`     | `string`                                                            | `"Last used"`                                               |                                                                                                                                                                           |
| `moreActionsLabel`  | `string`                                                            | `"More actions"`                                            | Accessible name of the button that opens a row's menu                                                                                                                     |
| `nameLabel`         | `string`                                                            | `"Name"`                                                    |                                                                                                                                                                           |
| `neverLabel`        | `string`                                                            | `"Never"`                                                   | For a key never used                                                                                                                                                      |
| `noMatchText`       | `string`                                                            | `"Nothing matches these filters"`                           | Shown in place of `noRecordsText` while the `FilterScope` around it has filters                                                                                           |
| `onRevoke`          | `(key: ApiKey) => unknown`                                          |                                                             | Adds a button to revoke a key, which asks first and may be async                                                                                                          |
| `readLabel`         | `string`                                                            | `"Read"`                                                    |                                                                                                                                                                           |
| `renderDetails`     | `(record: ApiKey) => ReactNode`                                     |                                                             | Opens a record in a `RecordDrawer` with this as its body, from its row or its first column, which becomes a button. The drawer's arrows step through the table's records. |
| `revokeConsequence` | `React.ReactNode`                                                   | `"Requests that use this key start failing straight away."` |                                                                                                                                                                           |
| `revokeLabel`       | `(name: string) => string`                                          | `` (name) => `Revoke ${name}` ``                            | Names the button and its confirmation                                                                                                                                     |
| `scopes`            | `ApiScope[]`                                                        | required                                                    | Names each scope a key has                                                                                                                                                |
| `storageKey`        | `string`                                                            |                                                             | Keeps the order and visibility of the columns in the preferences under this key, where `ColumnsMenu` and `SavedViews` change them                                         |
| `writeLabel`        | `string`                                                            | `"Read and write"`                                          |                                                                                                                                                                           |

<!-- props:end -->
