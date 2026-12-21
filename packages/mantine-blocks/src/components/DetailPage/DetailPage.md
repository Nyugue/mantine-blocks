# DetailPage

<!-- description: A record's page: its header, the page, and a side column of its properties that goes under the header in a narrow container -->

```tsx
import { DetailPage } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from DetailPage.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                               | Default                          | Description                                                                                                                                                                                                                                                                                                                       |
| ---------------- | ---------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actions`        | `PageAction[]`                     |                                  | Buttons, or links for those with an `href`, the last one filled as the page's main action. While the page is open, the command palette lists them under the title or their `group`, and their shortcuts work. When they don't fit, the others move into a menu, first ones first; in a narrow container, they go under the title. |
| `aside`          | `React.ReactNode`                  |                                  | Beside the page, such as the record's `RecordDetails`, or under the header in a narrow container                                                                                                                                                                                                                                  |
| `back`           | `Pick<PageTab, "label" \| "href">` |                                  | Above the title, a link back to where the page belongs, such as a record's list, `{ label, href }`, through the provider's `linkComponent`                                                                                                                                                                                        |
| `children`       | `React.ReactNode`                  |                                  | The page, such as `Panel`s                                                                                                                                                                                                                                                                                                        |
| `currentPath`    | `string`                           |                                  | The current path, whose tab is marked current, as in `SidebarNav`                                                                                                                                                                                                                                                                 |
| `description`    | `React.ReactNode`                  |                                  | After the title, such as an identifier and dates, or under it in a narrow container                                                                                                                                                                                                                                               |
| `errorMessage`   | `React.ReactNode`                  | `"That didn't work. Try again."` | Shown when an action throws something other than an Error                                                                                                                                                                                                                                                                         |
| `headerChildren` | `React.ReactNode`                  |                                  | Before the header's main action, as `PageHeader`'s `children`                                                                                                                                                                                                                                                                     |
| `moreLabel`      | `string`                           | `"More actions"`                 | Accessible name of the menu of actions that don't fit                                                                                                                                                                                                                                                                             |
| `order`          | `TitleOrder`                       | `1`                              |                                                                                                                                                                                                                                                                                                                                   |
| `status`         | `React.ReactNode`                  |                                  | Beside the title, such as a `StatusBadge` or a `StatusMenu`                                                                                                                                                                                                                                                                       |
| `tabs`           | `PageTab[]`                        |                                  | Under the title, links to the sections of the page, such as a record's overview and activity, each `{ label, href, badge }`                                                                                                                                                                                                       |
| `tabsLabel`      | `string`                           | `"Sections"`                     | Accessible name of the tabs                                                                                                                                                                                                                                                                                                       |
| `title`          | `React.ReactNode`                  | required                         |                                                                                                                                                                                                                                                                                                                                   |
| `undoLabel`      | `string`                           | `"Undo"`                         | The button of the notification that offers to undo an action with `undo`                                                                                                                                                                                                                                                          |

<!-- props:end -->

## Styles API

| Selector  | Element                       |
| --------- | ----------------------------- |
| `root`    | The wrapper                   |
| `header`  | The `PageHeader`              |
| `body`    | The page and the side column  |
| `content` | The page, from `children`     |
| `aside`   | The side column, from `aside` |
