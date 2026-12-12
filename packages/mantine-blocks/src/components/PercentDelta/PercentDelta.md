# PercentDelta

<!-- description: A change in percent, coloured by whether it's good news -->

```tsx
import { PercentDelta } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from PercentDelta.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop        | Type             | Default  | Description                                                           |
| ----------- | ---------------- | -------- | --------------------------------------------------------------------- |
| `decimals`  | `number`         |          | Fixed number of fraction digits                                       |
| `goodWhen`  | `"up" \| "down"` | `"up"`   | Which direction is good news, in the success tone                     |
| `locale`    | `string`         |          | Replaces the provider's locale                                        |
| `threshold` | `number`         | `0`      | A smaller change, up or down, reads as none: 0.005 for half a percent |
| `value`     | `number \| null` | required | The change as a fraction, 0.042 for 4.2%                              |

<!-- props:end -->
