# UsageMeter

<!-- description: How much of a limit is used, which warns near it and turns red over it -->

```tsx
import { UsageMeter } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from UsageMeter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                                                                     | Default                                                                                      | Description                                       |
| ---------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `compact`        | `boolean`                                                                                |                                                                                              | Writes large numbers short, such as 12K           |
| `description`    | `React.ReactNode`                                                                        |                                                                                              | Under the bar, such as when the count resets      |
| `label`          | `React.ReactNode`                                                                        | required                                                                                     | What's counted, such as "Seats"                   |
| `limit`          | `number \| null`                                                                         |                                                                                              | Without it, the use is unlimited and shows no bar |
| `unlimitedLabel` | `(used: number, formatted: string) => string`                                            | `` (used, formatted) => `${formatted} · Unlimited` ``                                        |                                                   |
| `used`           | `number`                                                                                 | required                                                                                     |                                                   |
| `usedLabel`      | `(used: number, limit: number, formattedUsed: string, formattedLimit: string) => string` | `` (used, limit, formattedUsed, formattedLimit) => `${formattedUsed} / ${formattedLimit}` `` |                                                   |
| `warnAt`         | `number`                                                                                 | `0.8`                                                                                        | The share of the limit from which the meter warns |

<!-- props:end -->

## Styles API

| Selector      | Element                       |
| ------------- | ----------------------------- |
| `root`        | The wrapper                   |
| `header`      | The label and the amount      |
| `label`       | What's counted                |
| `value`       | The amount used               |
| `bar`         | The bar, when there's a limit |
| `description` | The text under the bar        |
