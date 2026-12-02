# ApiKeysTable

<!-- description: A workspace's API keys, with what each can reach and when it was last used, and a button to revoke it -->

```tsx
import { ApiKeysTable } from "mantine-blocks/datatable";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ApiKeysTable.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                       | Default                                                     | Description                                                      |
| ------------------- | -------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------- |
| `accessLabel`       | `string`                   | `"Access"`                                                  |                                                                  |
| `createdLabel`      | `string`                   | `"Created"`                                                 |                                                                  |
| `errorMessage`      | `React.ReactNode`          | `"That didn't work. Try again."`                            | Shown when `onRevoke` throws something other than an Error       |
| `keys`              | `ApiKey[]`                 | required                                                    |                                                                  |
| `lastUsedLabel`     | `string`                   | `"Last used"`                                               |                                                                  |
| `nameLabel`         | `string`                   | `"Name"`                                                    |                                                                  |
| `neverLabel`        | `React.ReactNode`          | `"Never"`                                                   | For a key never used                                             |
| `onRevoke`          | `(key: ApiKey) => unknown` |                                                             | Adds a button to revoke a key, which asks first and may be async |
| `readLabel`         | `string`                   | `"Read"`                                                    |                                                                  |
| `revokeConsequence` | `React.ReactNode`          | `"Requests that use this key start failing straight away."` |                                                                  |
| `revokeLabel`       | `(name: string) => string` | `` (name) => `Revoke ${name}` ``                            | Title of the confirmation, and accessible name of the button     |
| `scopes`            | `ApiScope[]`               | required                                                    | Names each scope a key has                                       |
| `writeLabel`        | `string`                   | `"Read and write"`                                          |                                                                  |

<!-- props:end -->
