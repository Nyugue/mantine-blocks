# WebhookDeliveries

<!-- description: An endpoint's deliveries, each with its response, its time and a button to send it again -->

```tsx
import { WebhookDeliveries } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from WebhookDeliveries.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                                     | Default                          | Description                                                     |
| ----------------- | ---------------------------------------- | -------------------------------- | --------------------------------------------------------------- |
| `attemptLabel`    | `string`                                 | `"Attempt"`                      |                                                                 |
| `deliveries`      | `WebhookDelivery[]`                      | required                         |                                                                 |
| `durationLabel`   | `string`                                 | `"Time"`                         |                                                                 |
| `errorMessage`    | `React.ReactNode`                        | `"That didn't work. Try again."` | Shown when `onReplay` throws something other than an Error      |
| `eventLabel`      | `string`                                 | `"Event"`                        |                                                                 |
| `nextRetryLabel`  | `string`                                 | `"Next retry"`                   | Before the time of the next try                                 |
| `onReplay`        | `(delivery: WebhookDelivery) => unknown` |                                  | Adds a button that sends a delivery again. It may be async.     |
| `replayLabel`     | `string`                                 | `"Send again"`                   |                                                                 |
| `requestLabel`    | `string`                                 | `"Request"`                      | Heads what was sent in an open row                              |
| `responseLabel`   | `string`                                 | `"Response"`                     | Heads the column and the answer in an open row                  |
| `sentLabel`       | `string`                                 | `"Sent"`                         |                                                                 |
| `statusLabel`     | `string`                                 | `"Status"`                       |                                                                 |
| `statusLabels`    | `Record<string, string>`                 | `the status in words`            | Shown in the status badges, by status                           |
| `statusNamespace` | `string`                                 | `"delivery"`                     | Colours come from `BlocksProvider`'s `statuses` under this name |

<!-- props:end -->
