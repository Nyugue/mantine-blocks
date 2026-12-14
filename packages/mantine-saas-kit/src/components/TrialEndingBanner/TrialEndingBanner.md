# TrialEndingBanner

<!-- description: A strip across the app that counts down the days left in a trial, with a button to choose a plan, and grows more urgent as the end nears -->

```tsx
import { TrialEndingBanner } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from TrialEndingBanner.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                                                                               | Default                          | Description                                                                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `choosePlanHref`  | `string`                                                                           |                                  | Shows a link to choose a plan, through the provider's `linkComponent`, in place of the button                                                   |
| `choosePlanLabel` | `string`                                                                           | `"Choose a plan"`                |                                                                                                                                                 |
| `endsAt`          | `DateLike \| null`                                                                 | required                         | When the trial ends. Nothing shows without a valid date.                                                                                        |
| `errorMessage`    | `React.ReactNode`                                                                  | `"That didn't work. Try again."` | Shown when `onChoosePlan` throws something other than an Error                                                                                  |
| `icon`            | `React.ReactNode`                                                                  | `an hourglass`                   |                                                                                                                                                 |
| `message`         | `(daysLeft: number \| null, formattedDaysLeft: string, date: string) => ReactNode` |                                  | The message, from the days left, negative once the trial has ended, formatted, and the end date. `null` days until the page knows today's date. |
| `onChoosePlan`    | `() => unknown`                                                                    |                                  | Shows a button to choose a plan. It may be async: the button stays pending and the banner shows the error if it throws.                         |
| `urgentDays`      | `number`                                                                           | `3`                              | Days left from which the banner turns to a warning                                                                                              |

<!-- props:end -->

## Styles API

| Selector  | Element                     |
| --------- | --------------------------- |
| `root`    | The banner, an `Alert`      |
| `inner`   | The message and the action  |
| `message` | The message                 |
| `action`  | The button to choose a plan |
