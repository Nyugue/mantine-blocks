# Boolean

<!-- description: Yes or no: shown as words, filtered by either -->

A `boolean` field holds `true` or `false`, shown as `BooleanFilter`'s `yesLabel` or `noLabel`. Forms edit it with a Mantine `Select` of both.

```tsx
const fields = [{ name: "blocked", label: "Blocked", type: "boolean", filterable: true }];
```

## BooleanFilter

Filter on a yes or no field.

```tsx
import { BooleanFilter } from "mantine-blocks";
```

<!-- demo:BooleanFilter/usage -->

## Props

### BooleanFilter

<!-- props:BooleanFilter:start -->

<!-- Generated from BooleanFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop         | Type     | Default   | Description                                                        |
| ------------ | -------- | --------- | ------------------------------------------------------------------ |
| `anyLabel`   | `string` | `"Any"`   |                                                                    |
| `clearLabel` | `string` | `"Clear"` | Accessible name of the clear button                                |
| `field`      | `string` | required  | The record field it filters, such as "status" or "customer.region" |
| `label`      | `string` | required  |                                                                    |
| `noLabel`    | `string` | `"No"`    |                                                                    |
| `yesLabel`   | `string` | `"Yes"`   |                                                                    |

<!-- props:BooleanFilter:end -->
