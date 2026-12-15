# RecordDrawer

<!-- description: A record's details in a drawer, with its title, status and actions, and arrows and j and k to move to the next one -->

```tsx
import { RecordDrawer } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from RecordDrawer.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                | Default                                                                                                   | Description                                                                                                                                                 |
| ---------------- | ----------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actions`        | `React.ReactNode`                   |                                                                                                           | Buttons or a menu, before the record arrows                                                                                                                 |
| `children`       | `React.ReactNode`                   |                                                                                                           | The record's details                                                                                                                                        |
| `closeLabel`     | `string`                            | `"Close"`                                                                                                 |                                                                                                                                                             |
| `nextLabel`      | `string`                            | `"Next"`                                                                                                  |                                                                                                                                                             |
| `onNext`         | `() => void`                        |                                                                                                           | Adds an arrow and the `j` key                                                                                                                               |
| `onPrevious`     | `() => void`                        |                                                                                                           | Adds an arrow and the `k` key                                                                                                                               |
| `onRecordChange` | `(id: RecordId) => void`            |                                                                                                           | Opens the record before or after it in `recordIds`, from an arrow or the `j` and `k` keys                                                                   |
| `positionLabel`  | `PositionLabel`                     | `` (position, total, formattedPosition, formattedTotal) => `${formattedPosition} of ${formattedTotal}` `` |                                                                                                                                                             |
| `previousLabel`  | `string`                            | `"Previous"`                                                                                              |                                                                                                                                                             |
| `recordId`       | `RecordId \| null`                  |                                                                                                           | The open record's id, among `recordIds`                                                                                                                     |
| `recordIds`      | `RecordId[]`                        |                                                                                                           | The records the arrows move through, by id, such as a table's page: with `recordId` and `onRecordChange`, in place of `position`, `onPrevious` and `onNext` |
| `recordPosition` | `{ index: number; total: number; }` |                                                                                                           | The record, from 0, among the ones the arrows move through                                                                                                  |
| `shortcutsGroup` | `string`                            | `"Record"`                                                                                                | Groups `j` and `k` in the shortcuts dialog                                                                                                                  |
| `snapPoints`     | `(string \| number)[]`              | `[440, "60%", "90%"]`                                                                                     | The widths the handle drags it between, in pixels or as a share of the window. It opens at the first.                                                       |
| `title`          | `React.ReactNode`                   | required                                                                                                  | The record's name, which also names the drawer for screen readers                                                                                           |
| `withHandle`     | `boolean`                           | `true`                                                                                                    | Shows a handle on its edge that drags it between `snapPoints`                                                                                               |
| `withOverlay`    | `boolean`                           | `true`                                                                                                    | `false` leaves the page behind it in view and in reach, with `trapFocus`, `lockScroll` and `closeOnClickOutside` off                                        |

<!-- props:end -->

## Styles API

| Selector   | Element                                                    |
| ---------- | ---------------------------------------------------------- |
| `controls` | The actions, the position, the arrows and the close button |
| `position` | The record's position, such as "3 of 10"                   |
| `step`     | The previous and next arrows                               |

It also takes `Drawer`'s selectors, such as `content`, `body` and `handle`.
