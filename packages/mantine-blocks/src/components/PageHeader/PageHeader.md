# PageHeader

<!-- description: A page's title with its status and actions, which also run from the command palette and their shortcuts -->

```tsx
import { PageHeader } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from PageHeader.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                | Default                                                                                                   | Description                                                                                                                                                                                                                                                                   |
| ---------------- | ----------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actions`        | `PageAction[]`                      |                                                                                                           | Ghost buttons, or links for those with an `href`, the last one the page's main action. While the page is open, the command palette lists them under the title or their `group`, and their shortcuts work. When they don't fit, the others move into a menu, first ones first. |
| `back`           | `Pick<PageTab, "label" \| "href">`  |                                                                                                           | Before the title, "← Customers", a link back to where the page belongs, such as a record's list, `{ label, href }`, through the provider's `linkComponent`                                                                                                                    |
| `children`       | `React.ReactNode`                   |                                                                                                           | Before the main action, such as the trigger of `ExportDialog`                                                                                                                                                                                                                 |
| `currentPath`    | `string`                            |                                                                                                           | The current path, whose tab is marked current, as in `SidebarNav`                                                                                                                                                                                                             |
| `description`    | `React.ReactNode`                   |                                                                                                           | After the title, such as an identifier and dates, or under it when it doesn't fit beside                                                                                                                                                                                      |
| `errorMessage`   | `React.ReactNode`                   | `"That didn't work. Try again."`                                                                          | Shown when an action throws something other than an Error                                                                                                                                                                                                                     |
| `moreLabel`      | `string`                            | `"More actions"`                                                                                          | Accessible name of the menu of actions that don't fit                                                                                                                                                                                                                         |
| `nextHref`       | `string`                            |                                                                                                           | Adds an arrow to the record after and the `j` key                                                                                                                                                                                                                             |
| `nextLabel`      | `string`                            | `"Next"`                                                                                                  |                                                                                                                                                                                                                                                                               |
| `order`          | `TitleOrder`                        | `1`                                                                                                       |                                                                                                                                                                                                                                                                               |
| `positionLabel`  | `PositionLabel`                     | `` (position, total, formattedPosition, formattedTotal) => `${formattedPosition} of ${formattedTotal}` `` |                                                                                                                                                                                                                                                                               |
| `previousHref`   | `string`                            |                                                                                                           | Adds an arrow to the record before and the `k` key, through the provider's `linkComponent`                                                                                                                                                                                    |
| `previousLabel`  | `string`                            | `"Previous"`                                                                                              |                                                                                                                                                                                                                                                                               |
| `recordPosition` | `{ index: number; total: number; }` |                                                                                                           | The record, from 0, among the ones the arrows step through, such as its list's matches                                                                                                                                                                                        |
| `status`         | `React.ReactNode`                   |                                                                                                           | Beside the title, such as a `StatusBadge` or a `StatusMenu`                                                                                                                                                                                                                   |
| `tabs`           | `PageTab[]`                         |                                                                                                           | Under the title, links to the sections of the page, such as a record's overview and activity, each `{ label, href, badge }`                                                                                                                                                   |
| `tabsLabel`      | `string`                            | `"Sections"`                                                                                              | Accessible name of the tabs                                                                                                                                                                                                                                                   |
| `title`          | `React.ReactNode`                   | required                                                                                                  |                                                                                                                                                                                                                                                                               |
| `undoLabel`      | `string`                            | `"Undo"`                                                                                                  | The button of the notification that offers to undo an action with `undo`                                                                                                                                                                                                      |

<!-- props:end -->

## Styles API

| Selector      | Element                              |
| ------------- | ------------------------------------ |
| `root`        | The wrapper                          |
| `back`        | The link back, before the title      |
| `row`         | The heading, actions and description |
| `heading`     | The title and status                 |
| `title`       | The title                            |
| `actions`     | The buttons, the menu and `children` |
| `description` | The line under the title             |
