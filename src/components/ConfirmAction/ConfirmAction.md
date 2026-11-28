# ConfirmAction

<!-- description: A confirmation in a modal or a popover, with an optional typed phrase and reason -->

```tsx
import { ConfirmAction } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ConfirmAction.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                                                                                                                 | Default                                                  | Description                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `cancelLabel`    | `React.ReactNode`                                                                                                                    | `"Cancel"`                                               |                                                                                              |
| `children`       | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined` |                                                          | The trigger, usually a button, which opens the confirmation on click                         |
| `confirmLabel`   | `React.ReactNode`                                                                                                                    |                                                          | Replaces the label on the confirm button                                                     |
| `consequence`    | `React.ReactNode`                                                                                                                    |                                                          | What confirming does                                                                         |
| `disabledReason` | `React.ReactNode`                                                                                                                    |                                                          | Disables the trigger and shows why                                                           |
| `errorMessage`   | `React.ReactNode`                                                                                                                    | `"That didn't work. Try again."`                         | Shown when `onConfirm` throws something other than an Error                                  |
| `label`          | `string`                                                                                                                             | required                                                 | Title and confirm button, such as "Delete issues"                                            |
| `onClose`        | `() => void`                                                                                                                         |                                                          |                                                                                              |
| `onConfirm`      | `(details: { reason?: string; }) => void \| Promise<void>`                                                                           | required                                                 | Runs on confirm. The confirmation stays open while it runs and shows the error if it throws. |
| `opened`         | `boolean`                                                                                                                            |                                                          | Opens the confirmation without a trigger, from a menu for example                            |
| `phrase`         | `string`                                                                                                                             |                                                          | Keeps the confirm button disabled until the user types this phrase                           |
| `phraseLabel`    | `(phrase: string) => ReactNode`                                                                                                      | `(phrase) => <>Type <Code>{phrase}</Code> to confirm</>` | Label of the phrase field                                                                    |
| `reason`         | `"optional" \| "required"`                                                                                                           |                                                          | Asks for a reason, which `onConfirm` receives                                                |
| `reasonLabel`    | `React.ReactNode`                                                                                                                    | `"Reason"`                                               |                                                                                              |
| `title`          | `React.ReactNode`                                                                                                                    |                                                          | Replaces the label in the title                                                              |
| `tone`           | `Tone`                                                                                                                               |                                                          | Colour of the confirm button                                                                 |

<!-- props:end -->
