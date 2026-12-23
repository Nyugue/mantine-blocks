# OnboardingChecklist

<!-- description: A card with a new workspace's first steps, how many are done, and a link to each one left -->

```tsx
import { OnboardingChecklist } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from OnboardingChecklist.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                                                                                     | Default                                                                                            | Description                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `completedMessage` | `React.ReactNode`                                                                        |                                                                                                    | Shown over the steps once all of them are done. Without it, the checklist renders nothing then.                                                    |
| `description`      | `React.ReactNode`                                                                        |                                                                                                    | Under the title                                                                                                                                    |
| `dismissLabel`     | `string`                                                                                 | `"Dismiss"`                                                                                        | Accessible name of the close button                                                                                                                |
| `doneLabel`        | `string`                                                                                 | `"Done"`                                                                                           | Names a done step's icon to screen readers                                                                                                         |
| `errorMessage`     | `React.ReactNode`                                                                        | `"That didn't work. Try again."`                                                                   | Shown when `onDismiss` throws something other than an Error                                                                                        |
| `onDismiss`        | `() => unknown`                                                                          |                                                                                                    | Adds a close button, which calls this. Hiding the card is the app's. It may be async: the button waits, and the card shows the error if it throws. |
| `progressLabel`    | `(done: number, total: number, formattedDone: string, formattedTotal: string) => string` | `` (done, total, formattedDone, formattedTotal) => `${formattedDone} of ${formattedTotal} done` `` | Beside the bar, from the steps done and their number                                                                                               |
| `steps`            | `OnboardingStep[]`                                                                       | required                                                                                           | The first things to do, in order                                                                                                                   |
| `title`            | `React.ReactNode`                                                                        | `"Get started"`                                                                                    |                                                                                                                                                    |
| `withBorder`       | `boolean`                                                                                | `true`                                                                                             |                                                                                                                                                    |

<!-- props:end -->

## Styles API

| Selector    | Element                                   |
| ----------- | ----------------------------------------- |
| `root`      | The card                                  |
| `progress`  | The bar and the count of steps done       |
| `completed` | The message shown once every step is done |
| `steps`     | The list of steps                         |
| `step`      | Each step                                 |
| `icon`      | The icon saying a step is done or not     |
