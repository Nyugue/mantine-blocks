# WebhookDeliveries

<!-- description: An endpoint's deliveries beside the selected one's request, response and a button to send it again -->

```tsx
import { WebhookDeliveries } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from WebhookDeliveries.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                                                                              | Default                                                     | Description                                                                        |
| ----------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `access`          | `ActionAccess \| ((action: "replay", delivery: WebhookDelivery) => ActionAccess)` |                                                             | Whether the user may send deliveries again, for all of them or each delivery       |
| `actions`         | `React.ReactNode`                                                                 |                                                             | Buttons or menus at the end of the list's header                                   |
| `attemptLabel`    | `string`                                                                          | `"Attempt"`                                                 |                                                                                    |
| `backLabel`       | `string`                                                                          | `"Back"`                                                    | Returns to the list in a narrow container, where the details replace it            |
| `defaultValue`    | `SplitViewValue`                                                                  |                                                             |                                                                                    |
| `deliveries`      | `WebhookDelivery[]`                                                               | required                                                    |                                                                                    |
| `durationLabel`   | `string`                                                                          | `"Duration"`                                                |                                                                                    |
| `emptyDetail`     | `React.ReactNode`                                                                 | `"Pick a delivery to see what was sent and what came back"` | In place of the details while no delivery is picked                                |
| `emptyList`       | `React.ReactNode`                                                                 |                                                             | In place of the items while there are none                                         |
| `errorMessage`    | `React.ReactNode`                                                                 | `"That didn't work. Try again."`                            | Shown when `onReplay` throws something other than an Error                         |
| `eventLabel`      | `string`                                                                          | `"Event"`                                                   |                                                                                    |
| `listWidth`       | `string \| number`                                                                | `320`                                                       |                                                                                    |
| `nextLabel`       | `string`                                                                          | `"Next item"`                                               | Describes the J and Down keys in the shortcuts dialog                              |
| `nextRetryLabel`  | `string`                                                                          | `"Next retry"`                                              | Before the time of the next try                                                    |
| `onChange`        | `(value: SplitViewValue) => void`                                                 |                                                             |                                                                                    |
| `onReplay`        | `(delivery: WebhookDelivery) => unknown`                                          |                                                             | Adds a button that sends a delivery again. It may be async.                        |
| `previousLabel`   | `string`                                                                          | `"Previous item"`                                           | Describes the K and Up keys                                                        |
| `renderDelivery`  | `(item: WebhookDelivery, state: { selected: boolean; }) => ReactNode`             |                                                             | Draws a delivery's row in the list, in place of the event, the time and the status |
| `replayLabel`     | `string`                                                                          | `"Send again"`                                              |                                                                                    |
| `requestLabel`    | `string`                                                                          | `"Request"`                                                 | Heads what was sent                                                                |
| `responseLabel`   | `string`                                                                          | `"Response"`                                                | Heads the answer                                                                   |
| `sentLabel`       | `string`                                                                          | `"Sent"`                                                    |                                                                                    |
| `shortcutsGroup`  | `string`                                                                          | `"List"`                                                    | Heads these shortcuts in the shortcuts dialog                                      |
| `statusLabel`     | `string`                                                                          | `"Status"`                                                  |                                                                                    |
| `statusLabels`    | `Record<string, string>`                                                          | `the status in words`                                       | Shown in the status badges, by status                                              |
| `statusNamespace` | `string`                                                                          | `"delivery"`                                                | Colours come from `BlocksProvider`'s `statuses` under this name                    |
| `title`           | `React.ReactNode`                                                                 |                                                             | Heads the list, a level 2 heading                                                  |
| `value`           | `SplitViewValue`                                                                  |                                                             | The key of the selected item, `null` for none                                      |
| `withBorder`      | `boolean`                                                                         | `true`                                                      |                                                                                    |

<!-- props:end -->
