# WebhooksTable

<!-- description: The endpoints an app sends events to, each with its events, its last delivery and a switch -->

```tsx
import { WebhooksTable } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from WebhooksTable.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                                                       | Default                                                | Description                                                                                                                                                               |
| ------------------- | ---------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actionsLabel`      | `string`                                                   | `"Actions"`                                            | Accessible name of the actions column                                                                                                                                     |
| `allEventsLabel`    | `string`                                                   | `"All events"`                                         | For an endpoint with no event types                                                                                                                                       |
| `detailsTitle`      | `(record: WebhookEndpoint) => ReactNode`                   | `the first column's value`                             | Heads the drawer                                                                                                                                                          |
| `disabledLabel`     | `string`                                                   | `"Disabled"`                                           | For an endpoint that is off, when there is no switch                                                                                                                      |
| `enabledLabel`      | `string`                                                   | `"Enabled"`                                            |                                                                                                                                                                           |
| `endpointLabel`     | `string`                                                   | `"Endpoint"`                                           |                                                                                                                                                                           |
| `endpoints`         | `WebhookEndpoint[]`                                        | required                                               |                                                                                                                                                                           |
| `errorMessage`      | `React.ReactNode`                                          | `"That didn't work. Try again."`                       | Shown when an action throws something other than an Error                                                                                                                 |
| `eventsLabel`       | `string`                                                   | `"Events"`                                             |                                                                                                                                                                           |
| `inlineRowActions`  | `number`                                                   | `3`                                                    | How many actions a row shows as buttons. When a row on the page has more, every row shows one menu of all its actions.                                                    |
| `lastDeliveryLabel` | `string`                                                   | `"Last delivery"`                                      |                                                                                                                                                                           |
| `maxEvents`         | `number`                                                   | `3`                                                    | The most event types a row shows, fewer when they don't fit, before it counts the rest                                                                                    |
| `moreActionsLabel`  | `string`                                                   | `"More actions"`                                       | Accessible name of the button that opens a row's menu                                                                                                                     |
| `moreEventsLabel`   | `(count: number, formatted: string) => string`             | `` (count, formatted) => `${formatted} more events` `` | Names the button that shows the rest                                                                                                                                      |
| `neverLabel`        | `string`                                                   | `"Never"`                                              | For an endpoint that never received anything                                                                                                                              |
| `noMatchText`       | `string`                                                   | `"Nothing matches these filters"`                      | Shown in place of `noRecordsText` while the `FilterScope` around it has filters                                                                                           |
| `onRemove`          | `(endpoint: WebhookEndpoint) => unknown`                   |                                                        | Adds a button to remove an endpoint, which asks first and may be async                                                                                                    |
| `onToggle`          | `(endpoint: WebhookEndpoint, enabled: boolean) => unknown` |                                                        | Makes the enabled column a switch. It may be async.                                                                                                                       |
| `removeConsequence` | `React.ReactNode`                                          | `"It stops receiving events straight away."`           |                                                                                                                                                                           |
| `removeLabel`       | `(name: string) => string`                                 | `` (name) => `Remove ${name}` ``                       | Names the button and its confirmation, with the endpoint's name or URL                                                                                                    |
| `renderDetails`     | `(record: WebhookEndpoint) => ReactNode`                   |                                                        | Opens a record in a `RecordDrawer` with this as its body, from its row or its first column, which becomes a button. The drawer's arrows step through the table's records. |
| `statusLabels`      | `Record<string, string>`                                   | `the status in words`                                  | Shown in the status badges, by status                                                                                                                                     |
| `statusNamespace`   | `string`                                                   | `"delivery"`                                           | Colours of `lastStatus` come from `BlocksProvider`'s `statuses` under this name                                                                                           |
| `storageKey`        | `string`                                                   |                                                        | Keeps the order and visibility of the columns in the preferences under this key, where `ColumnsMenu` and `SavedViews` change them                                         |

<!-- props:end -->
