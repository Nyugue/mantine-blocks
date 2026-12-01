# StatCard

<!-- description: A number with its change since the previous period, which can open the list it counts -->

```tsx
import { StatCard } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from StatCard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                            | Default                                     | Description                                                                                        |
| -------------- | ------------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `delta`        | `number \| null`                |                                             | The change from the previous period as a fraction, from `percentChange`                            |
| `deltaLabel`   | `React.ReactNode`               |                                             | After the delta, such as "vs previous period"                                                      |
| `goodWhen`     | `"up" \| "down"`                | `"up"`                                      | Which direction is good news, in the success tone                                                  |
| `href`         | `string`                        |                                             | Makes the card a link, such as one from `filtersHref` that opens the list page on the same filters |
| `ignored`      | `string[]`                      |                                             | The dashboard filters it doesn't follow, from `useFilters`                                         |
| `ignoredLabel` | `(fields: string) => ReactNode` | `(fields) => <>Not filtered by {fields}</>` |                                                                                                    |
| `label`        | `React.ReactNode`               | required                                    | What it measures, such as "Revenue"                                                                |
| `loading`      | `boolean`                       |                                             | Shows skeletons in place of the value and the delta                                                |
| `value`        | `React.ReactNode`               | required                                    | The number, formatted, such as a `MoneyText`                                                       |
| `withBorder`   | `boolean`                       | `true`                                      |                                                                                                    |

<!-- props:end -->

## Styles API

| Selector  | Element                       |
| --------- | ----------------------------- |
| `root`    | The card, or the link         |
| `label`   | What it measures              |
| `value`   | The number                    |
| `delta`   | The change and its label      |
| `ignored` | The filters it doesn't follow |
