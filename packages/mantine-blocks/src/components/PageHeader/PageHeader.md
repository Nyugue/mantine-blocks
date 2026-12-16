# PageHeader

<!-- description: A page's title with its breadcrumbs, status and actions, which also run from the command palette and their shortcuts -->

```tsx
import { PageHeader } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from PageHeader.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type               | Default                          | Description                                                                                                                                                                                                                                                                                                                       |
| ------------------ | ------------------ | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actions`          | `PageAction[]`     |                                  | Buttons, or links for those with an `href`, the last one filled as the page's main action. While the page is open, the command palette lists them under the title or their `group`, and their shortcuts work. When they don't fit, the others move into a menu, first ones first; in a narrow container, they go under the title. |
| `breadcrumbs`      | `PageBreadcrumb[]` |                                  | Above the title, usually ending with the current page                                                                                                                                                                                                                                                                             |
| `breadcrumbsLabel` | `string`           | `"Breadcrumbs"`                  |                                                                                                                                                                                                                                                                                                                                   |
| `children`         | `React.ReactNode`  |                                  | Before the main action, such as the trigger of `ExportDialog`                                                                                                                                                                                                                                                                     |
| `currentPath`      | `string`           |                                  | The current path, whose tab is marked current, as in `SidebarNav`                                                                                                                                                                                                                                                                 |
| `description`      | `React.ReactNode`  |                                  | Under the title, such as an identifier and dates                                                                                                                                                                                                                                                                                  |
| `errorMessage`     | `React.ReactNode`  | `"That didn't work. Try again."` | Shown when an action throws something other than an Error                                                                                                                                                                                                                                                                         |
| `moreLabel`        | `string`           | `"More actions"`                 | Accessible name of the menu of actions that don't fit                                                                                                                                                                                                                                                                             |
| `order`            | `TitleOrder`       | `2`                              |                                                                                                                                                                                                                                                                                                                                   |
| `status`           | `React.ReactNode`  |                                  | Beside the title, such as a `StatusBadge` or a `StatusMenu`                                                                                                                                                                                                                                                                       |
| `tabs`             | `PageTab[]`        |                                  | Under the title, links to the sections of the page, such as a record's overview and activity, each `{ label, href, badge }`                                                                                                                                                                                                       |
| `tabsLabel`        | `string`           | `"Sections"`                     | Accessible name of the tabs                                                                                                                                                                                                                                                                                                       |
| `title`            | `React.ReactNode`  | required                         |                                                                                                                                                                                                                                                                                                                                   |
| `undoLabel`        | `string`           | `"Undo"`                         | The button of the notification that offers to undo an action with `undo`                                                                                                                                                                                                                                                          |

<!-- props:end -->

## Styles API

| Selector      | Element                              |
| ------------- | ------------------------------------ |
| `root`        | The wrapper                          |
| `breadcrumbs` | The breadcrumbs' `nav`               |
| `row`         | The heading, actions and description |
| `heading`     | The title and status                 |
| `title`       | The title                            |
| `actions`     | The buttons, the menu and `children` |
| `description` | The line under the title             |
