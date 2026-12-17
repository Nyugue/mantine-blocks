# CreateWebhook

<!-- description: A dialog that adds a webhook endpoint from its URL and its events, or all of them, and shows its signing secret once -->

```tsx
import { CreateWebhook } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from CreateWebhook.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                                                                                                                                 | Default                                  | Description                                                                                                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `allEventsLabel`    | `string`                                                                                                                             | `"All events"`                           | The choice that sends every event                                                                                                                                                                 |
| `cancelLabel`       | `string`                                                                                                                             | `"Cancel"`                               |                                                                                                                                                                                                   |
| `children`          | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined` |                                          | The trigger, usually a button, which opens the dialog on click. Without one, and without `opened`, a button labelled with the title opens it.                                                     |
| `closeLabel`        | `string`                                                                                                                             | `"Close"`                                | Names the dialog's close button                                                                                                                                                                   |
| `createdTitle`      | `React.ReactNode`                                                                                                                    | `"Copy the signing secret"`              | Title once the endpoint exists with a secret                                                                                                                                                      |
| `createLabel`       | `string`                                                                                                                             | `"Add endpoint"`                         |                                                                                                                                                                                                   |
| `disabledReason`    | `React.ReactNode`                                                                                                                    |                                          | Disables the trigger and shows why                                                                                                                                                                |
| `doneLabel`         | `string`                                                                                                                             | `"Done"`                                 |                                                                                                                                                                                                   |
| `errorMessage`      | `React.ReactNode`                                                                                                                    | `"That didn't work. Try again."`         | Shown when `onCreate` throws something other than an Error                                                                                                                                        |
| `eventsLabel`       | `string`                                                                                                                             | `"Events to send"`                       |                                                                                                                                                                                                   |
| `eventTypes`        | `WebhookEventType[]`                                                                                                                 | required                                 | What an endpoint can subscribe to                                                                                                                                                                 |
| `onClose`           | `() => void`                                                                                                                         |                                          |                                                                                                                                                                                                   |
| `onCreate`          | `(draft: { url: string; events: string[]; }) => unknown`                                                                             | required                                 | Creates the endpoint, with no `events` for every event. When it returns a signing `secret`, the dialog shows it once. It may be async: the dialog stays pending and shows the error if it throws. |
| `onOpen`            | `() => void`                                                                                                                         |                                          | Runs when the trigger asks to open it                                                                                                                                                             |
| `opened`            | `boolean`                                                                                                                            |                                          | Opens it from the app's own state, such as a menu item                                                                                                                                            |
| `secretLabel`       | `string`                                                                                                                             | `"Signing secret"`                       |                                                                                                                                                                                                   |
| `secretWarning`     | `React.ReactNode`                                                                                                                    | `"Copy it now. You won't see it again."` |                                                                                                                                                                                                   |
| `title`             | `React.ReactNode`                                                                                                                    | `"Add an endpoint"`                      |                                                                                                                                                                                                   |
| `urlInvalidMessage` | `React.ReactNode`                                                                                                                    | `"Enter an https:// address"`            |                                                                                                                                                                                                   |
| `urlLabel`          | `string`                                                                                                                             | `"Endpoint URL"`                         |                                                                                                                                                                                                   |
| `urlPlaceholder`    | `string`                                                                                                                             | `"https://example.com/webhooks"`         |                                                                                                                                                                                                   |

<!-- props:end -->

## Styles API

| Selector  | Element                                                   |
| --------- | --------------------------------------------------------- |
| `body`    | The modal's content, before and after the endpoint exists |
| `events`  | The checkboxes of all events and of each event type       |
| `error`   | The error, when `onCreate` throws                         |
| `warning` | The warning beside the secret                             |
| `actions` | The buttons at the bottom                                 |
