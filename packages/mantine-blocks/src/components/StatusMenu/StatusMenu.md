# StatusMenu

<!-- description: A status badge that opens the statuses it can move to, asking first for the ones that need a confirmation or a reason -->

```tsx
import { StatusMenu } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from StatusMenu.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                                         | Default                             | Description                                                                          |
| ---------------- | ------------------------------------------------------------ | ----------------------------------- | ------------------------------------------------------------------------------------ |
| `confirmLabel`   | `(label: string) => string`                                  | `` (label) => `Move to ${label}` `` | Title and button of the confirmation                                                 |
| `disabledReason` | `React.ReactNode`                                            |                                     | Disables the menu and shows why                                                      |
| `errorMessage`   | `React.ReactNode`                                            | `"That didn't work. Try again."`    | Shown when `onChange` throws something other than an Error                           |
| `moves`          | `Partial<Record<Status, Status[]>>`                          | `any status to any other`           | The statuses each one can move to. A status it leaves out can't move.                |
| `namespace`      | `string`                                                     | required                            | Group of statuses in `BlocksProvider`'s `statuses`, which colour the badges          |
| `onChange`       | `(status: Status, details: { reason?: string; }) => unknown` | required                            | Runs on a move. The menu stays open while it runs, and shows the error if it throws. |
| `options`        | `StatusMenuOption<Status>[]`                                 | required                            | Every status, in order, with its label                                               |
| `targetLabel`    | `(label: string) => string`                                  | `` (label) => `Status: ${label}` `` | Accessible name of the badge that opens the menu                                     |
| `value`          | `string \| number`                                           | required                            |                                                                                      |

<!-- props:end -->

## Styles API

| Selector  | Element                                  |
| --------- | ---------------------------------------- |
| `trigger` | The badge's button, which opens the menu |
| `icon`    | The chevron after the badge              |

It also takes `Menu`'s selectors, such as `dropdown` and `item`.
