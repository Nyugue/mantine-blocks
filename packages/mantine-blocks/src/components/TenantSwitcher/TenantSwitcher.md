# TenantSwitcher

<!-- description: Picks the tenant a console works in, or every tenant at once where the backend allows it -->

```tsx
import { TenantSwitcher } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from TenantSwitcher.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                                 | Default                          | Description                                                                                                                          |
| ------------------- | ------------------------------------ | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `allLabel`          | `string`                             | `"All tenants"`                  |                                                                                                                                      |
| `collapsed`         | `boolean`                            |                                  | Shows the avatar only, as `AppFrame` does while its sidebar is collapsed                                                             |
| `createLabel`       | `string`                             | `"Create a tenant"`              |                                                                                                                                      |
| `defaultValue`      | `string \| null`                     |                                  |                                                                                                                                      |
| `errorMessage`      | `React.ReactNode`                    | `"That didn't work. Try again."` | Shown when `onChange` throws something other than an Error                                                                           |
| `label`             | `string`                             | `"Tenants"`                      | Names the switcher and its list of tenants for screen readers                                                                        |
| `nothingFoundLabel` | `string`                             | `"No tenant matches"`            |                                                                                                                                      |
| `onChange`          | `(value: string \| null) => unknown` |                                  | Switches to the picked tenant. It may be async: the list stays open and pending until it resolves, and shows the error if it throws. |
| `onCreate`          | `() => void`                         |                                  | Adds an entry at the end of the list that runs it, such as opening a form to create a tenant                                         |
| `placeholder`       | `string`                             | `"Pick a tenant"`                | Shown while no tenant is picked, without `withAll`                                                                                   |
| `searchable`        | `boolean`                            | `true`                           | Adds a search box over the list                                                                                                      |
| `searchPlaceholder` | `string`                             | `"Search tenants"`               |                                                                                                                                      |
| `tenants`           | `EntityOption[]`                     | required                         | The tenants to pick from, with their `id`, `name` and, for a logo, `icon` or `image`                                                 |
| `value`             | `string \| null`                     |                                  | The picked tenant's id. `null` is every tenant with `withAll`, and none without it.                                                  |
| `withAll`           | `boolean`                            |                                  | Offers every tenant at once, as `null`, for backends that can read across tenants                                                    |

<!-- props:end -->

## Styles API

| Selector | Element                                |
| -------- | -------------------------------------- |
| `root`   | The button that opens the list         |
| `label`  | The tenant's name                      |
| `icon`   | The icon after the name                |
| `error`  | The error of a switch that didn't work |
