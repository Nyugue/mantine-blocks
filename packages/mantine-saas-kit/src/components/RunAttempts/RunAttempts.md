# RunAttempts

<!-- description: A run's attempts in order, each with its status, time and the error it failed with -->

```tsx
import { RunAttempts } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from RunAttempts.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                                                  | Default                                                         | Description                                                                              |
| ----------------- | ----------------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `attempts`        | `RunAttempt[]`                                        | required                                                        |                                                                                          |
| `attemptTitle`    | `(number: number, formattedNumber: string) => string` | `` (number, formattedNumber) => `Attempt ${formattedNumber}` `` | Each attempt's title                                                                     |
| `renderAttempt`   | `(attempt: RunAttempt) => ReactNode`                  |                                                                 | Draws an attempt under its label and status, in place of the time, the bar and the error |
| `statusLabels`    | `Record<string, string>`                              | `the status in words`                                           | Shown in the status badges, by status                                                    |
| `statusNamespace` | `string`                                              | `"run"`                                                         | Colours come from `BlocksProvider`'s `statuses` under this name                          |

<!-- props:end -->
