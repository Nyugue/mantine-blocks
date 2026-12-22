# ApiScopesPicker

<!-- description: What an API key can reach, as no access, read, or read and write for each resource -->

```tsx
import { ApiScopesPicker } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ApiScopesPicker.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                              | Default                                | Description                                                                         |
| ------------------- | --------------------------------- | -------------------------------------- | ----------------------------------------------------------------------------------- |
| `accessLabel`       | `(scope: string) => string`       | `` (scope) => `${scope} access` ``     | Accessible name of a scope's choices                                                |
| `defaultValue`      | `ApiScopesValue`                  |                                        |                                                                                     |
| `groupAccessLabel`  | `(group: string) => string`       | `` (group) => `All ${group} scopes` `` | Accessible name of the choices in a group's row, which set every scope of the group |
| `noneLabel`         | `string`                          | `"No access"`                          |                                                                                     |
| `nothingFoundLabel` | `string`                          | `"No scope matches"`                   |                                                                                     |
| `onChange`          | `(value: ApiScopesValue) => void` |                                        |                                                                                     |
| `readLabel`         | `string`                          | `"Read"`                               |                                                                                     |
| `readOnly`          | `boolean`                         |                                        |                                                                                     |
| `scopes`            | `ApiScope[]`                      | required                               | The rows, grouped by `group` in the order the groups first appear                   |
| `searchable`        | `boolean`                         | `true from 8 scopes`                   | Adds a search box over the scopes                                                   |
| `searchPlaceholder` | `string`                          | `"Search scopes"`                      |                                                                                     |
| `value`             | `ApiScopesValue`                  |                                        |                                                                                     |
| `writeLabel`        | `string`                          | `"Read and write"`                     |                                                                                     |

<!-- props:end -->

## Styles API

| Selector  | Element                                  |
| --------- | ---------------------------------------- |
| `root`    | The wrapper                              |
| `table`   | The table                                |
| `group`   | The row that names a group               |
| `row`     | A scope's row                            |
| `label`   | The scope's name                         |
| `control` | The scope's access, a `SegmentedControl` |
