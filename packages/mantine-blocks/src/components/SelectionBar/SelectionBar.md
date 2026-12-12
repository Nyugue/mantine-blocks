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
| `countLabel`     | `(count: number, formatted: string) => string`                                          | `` (count, formatted) => `${formatted} selected` ``   | Says how many are selected                                                  |
| `selectAllLabel` | `(total: number, formatted: string) => string`                                          | `` (total, formatted) => `Select all ${formatted}` `` | Offers to select the records on every page, once the whole page is selected |
| `selection`      | `Pick<RecordSelection, "clear" \| "total" \| "count" \| "canSelectAll" \| "selectAll">` | required                                              | From `useRecordSelection`                                                   |

<!-- props:end -->

## Styles API

| Selector      | Element                              |
| ------------- | ------------------------------------ |
| `root`        | The bar                              |
| `label`       | How many are selected                |
| `divider`     | The line before the bulk actions     |
| `closeButton` | The button that clears the selection |
