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

| Prop                | Type                              | Default               | Description                                                                         |
| ------------------- | --------------------------------- | --------------------- | ----------------------------------------------------------------------------------- |
| `allLabel`          | `string`                          | `"All tenants"`       |                                                                                     |
| `collapsed`         | `boolean`                         |                       | Shows the avatar only, as `AppFrame` does while its sidebar is collapsed            |
| `defaultValue`      | `string \| null`                  |                       |                                                                                     |
| `label`             | `string`                          | `"Tenants"`           | Names the list of tenants for screen readers                                        |
| `nothingFoundLabel` | `string`                          | `"No tenant matches"` |                                                                                     |
| `onChange`          | `(value: string \| null) => void` |                       |                                                                                     |
| `placeholder`       | `string`                          | `"Pick a tenant"`     | Shown while no tenant is picked, without `withAll`                                  |
| `searchPlaceholder` | `string`                          | `"Search tenants"`    |                                                                                     |
| `tenants`           | `EntityOption[]`                  | required              | The tenants to pick from, with their `id`, `name` and, for a logo, `icon`           |
| `value`             | `string \| null`                  |                       | The picked tenant's id. `null` is every tenant with `withAll`, and none without it. |
| `withAll`           | `boolean`                         |                       | Offers every tenant at once, as `null`, for backends that can read across tenants   |

<!-- props:end -->

## Styles API

| Selector | Element                        |
| -------- | ------------------------------ |
| `root`   | The button that opens the list |
| `label`  | The tenant's name              |
| `icon`   | The icon after the name        |
