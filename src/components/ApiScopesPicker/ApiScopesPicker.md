# ApiScopesPicker

<!-- description: What an API key can reach, as no access, read, or read and write for each resource -->

```tsx
import { ApiScopesPicker } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ApiScopesPicker.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                              | Default                            | Description                                                       |
| -------------- | --------------------------------- | ---------------------------------- | ----------------------------------------------------------------- |
| `accessLabel`  | `(scope: string) => string`       | `` (scope) => `${scope} access` `` | Accessible name of a scope's choices                              |
| `defaultValue` | `ApiScopesValue`                  |                                    |                                                                   |
| `noneLabel`    | `string`                          | `"No access"`                      |                                                                   |
| `onChange`     | `(value: ApiScopesValue) => void` |                                    |                                                                   |
| `readLabel`    | `string`                          | `"Read"`                           |                                                                   |
| `readOnly`     | `boolean`                         |                                    |                                                                   |
| `scopes`       | `ApiScope[]`                      | required                           | The rows, grouped by `group` in the order the groups first appear |
| `value`        | `ApiScopesValue`                  |                                    |                                                                   |
| `writeLabel`   | `string`                          | `"Read and write"`                 |                                                                   |

<!-- props:end -->
