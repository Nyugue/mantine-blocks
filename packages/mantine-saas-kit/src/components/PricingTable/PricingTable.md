# PricingTable

<!-- description: Plans side by side, each with its price, what it gives and a button to pick it -->

```tsx
import { PricingTable } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from PricingTable.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                                                                                              | Default                                        | Description                                                                                                                                                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `currency`         | `string`                                                                                          | `the provider's currency`                      | ISO 4217 code of the prices                                                                                                                                                                                                             |
| `currentInterval`  | `string`                                                                                          |                                                | The interval the customer pays by: `currentPlan` says so only while this interval shows                                                                                                                                                 |
| `currentLabel`     | `string`                                                                                          | `"Current plan"`                               |                                                                                                                                                                                                                                         |
| `currentPlan`      | `string`                                                                                          |                                                | The plan the customer is on, which says so in place of its button                                                                                                                                                                       |
| `customPriceLabel` | `string`                                                                                          | `"Custom"`                                     | A plan without a price                                                                                                                                                                                                                  |
| `defaultInterval`  | `string`                                                                                          | `` `currentInterval`, or the first interval `` |                                                                                                                                                                                                                                         |
| `errorMessage`     | `React.ReactNode`                                                                                 | `"That didn't work. Try again."`               | Shown when `onSelect` throws something other than an Error                                                                                                                                                                              |
| `freeLabel`        | `string`                                                                                          | `"Free"`                                       | A price of 0                                                                                                                                                                                                                            |
| `interval`         | `string`                                                                                          |                                                |                                                                                                                                                                                                                                         |
| `intervals`        | `{ value: string; label: string; }[]`                                                             |                                                | Billing intervals to switch between, such as monthly and yearly, shown over the plans                                                                                                                                                   |
| `onIntervalChange` | `(interval: string) => void`                                                                      |                                                |                                                                                                                                                                                                                                         |
| `onSelect`         | `((plan: PricingPlan, interval: string) => unknown) \| undefined`                                 |                                                | Runs with the plan and the interval shown when a plan's button is clicked, pending while it does, as a read: picking a plan doesn't refresh the app's queries, while the change it leads to does. Without it, the plans have no button. |
| `plans`            | `PricingPlan[]`                                                                                   | required                                       |                                                                                                                                                                                                                                         |
| `renderPlan`       | `((plan: PricingPlan, state: { current: boolean; interval: string; }) => ReactNode) \| undefined` |                                                | Draws a plan's card above its button, in place of the name, the price and the features                                                                                                                                                  |
| `selectLabel`      | `(name: string) => string`                                                                        | `` (name) => `Choose ${name}` ``               |                                                                                                                                                                                                                                         |

<!-- props:end -->

## Styles API

| Selector      | Element                                 |
| ------------- | --------------------------------------- |
| `root`        | The grid of plans                       |
| `plan`        | A plan's card                           |
| `header`      | The name, the badge and the description |
| `title`       | The plan's name                         |
| `description` | The text under the name                 |
| `price`       | The price and its period                |
| `list`        | The features                            |
| `footer`      | The button, or the current plan's label |
| `error`       | The error message                       |
