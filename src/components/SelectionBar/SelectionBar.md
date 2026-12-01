# SelectionBar

<!-- description: Mantine's ActionBar for the records selected in a table, which offers to select everything that matches -->

```tsx
import { SelectionBar, useRecordSelection } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SelectionBar.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                                                                    | Default                                               | Description                                                                 |
| ---------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------- |
| `children`       | `React.ReactNode`                                                                       |                                                       | The bulk actions                                                            |
| `clearLabel`     | `string`                                                                                | `"Clear selection"`                                   | Accessible name of the close button, which clears the selection             |
| `countLabel`     | `(count: number, formatted: string) => ReactNode`                                       | `` (count, formatted) => `${formatted} selected` ``   | Says how many are selected                                                  |
| `selectAllLabel` | `(total: number, formatted: string) => ReactNode`                                       | `` (total, formatted) => `Select all ${formatted}` `` | Offers to select the records on every page, once the whole page is selected |
| `selection`      | `Pick<RecordSelection, "total" \| "count" \| "clear" \| "canSelectAll" \| "selectAll">` | required                                              | From `useRecordSelection`                                                   |

<!-- props:end -->
