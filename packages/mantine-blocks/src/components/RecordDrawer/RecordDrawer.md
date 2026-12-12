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

| Prop             | Type                                | Default                                                                                                   | Description                                                                                                                                                                 |
| ---------------- | ----------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actions`        | `React.ReactNode`                   |                                                                                                           | Buttons or a menu, before the record arrows                                                                                                                                 |
| `children`       | `React.ReactNode`                   |                                                                                                           | The record's details                                                                                                                                                        |
| `closeLabel`     | `string`                            | `"Close"`                                                                                                 |                                                                                                                                                                             |
| `ids`            | `RecordId[]`                        |                                                                                                           | The records the arrows move through, by id, such as a table's page: with `recordId` and `onNavigate`, in place of `position`, `onPrevious` and `onNext`                     |
| `nextLabel`      | `string`                            | `"Next"`                                                                                                  |                                                                                                                                                                             |
| `onNavigate`     | `(id: RecordId) => void`            |                                                                                                           | Opens the record before or after it in `ids`, from an arrow or the `j` and `k` keys                                                                                         |
| `onNext`         | `() => void`                        |                                                                                                           | Adds an arrow and the `j` key                                                                                                                                               |
| `onPrevious`     | `() => void`                        |                                                                                                           | Adds an arrow and the `k` key                                                                                                                                               |
| `position`       | `{ index: number; total: number; }` |                                                                                                           | The record, from 0, among the ones the arrows move through                                                                                                                  |
| `positionLabel`  | `PositionLabel`                     | `` (position, total, formattedPosition, formattedTotal) => `${formattedPosition} of ${formattedTotal}` `` |                                                                                                                                                                             |
| `previousLabel`  | `string`                            | `"Previous"`                                                                                              |                                                                                                                                                                             |
| `recordId`       | `RecordId \| null`                  |                                                                                                           | The open record's id, among `ids`                                                                                                                                           |
| `resizeLabel`    | `string`                            | `"Resize"`                                                                                                | Accessible name of the edge that resizes it                                                                                                                                 |
| `shortcutsGroup` | `string`                            | `"Record"`                                                                                                | Groups `j` and `k` in the shortcuts dialog                                                                                                                                  |
| `storageKey`     | `string`                            |                                                                                                           | Keeps the width the user drags it to in the preferences under this key. Double-click the edge to go back to `size`. Without a key, drawers of one `size` share their width. |
| `title`          | `React.ReactNode`                   | required                                                                                                  | The record's name, which also names the drawer for screen readers                                                                                                           |
| `withOverlay`    | `boolean`                           | `true`                                                                                                    | `false` leaves the page behind it in view and in reach, with `trapFocus`, `lockScroll` and `closeOnClickOutside` off                                                        |

<!-- props:end -->

## Styles API

| Selector       | Element                                                    |
| -------------- | ---------------------------------------------------------- |
| `controls`     | The actions, the position, the arrows and the close button |
| `position`     | The record's position, such as "3 of 10"                   |
| `step`         | The previous and next arrows                               |
| `resizeHandle` | The edge that resizes the drawer                           |

It also takes `Drawer`'s selectors, such as `content` and `body`.
