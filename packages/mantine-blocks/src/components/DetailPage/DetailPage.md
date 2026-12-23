# DetailPage

<!-- description: A record's page: its header, the page, and a side column of its properties that goes under the header on a small screen -->

```tsx
import { DetailPage } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from DetailPage.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                | Default  | Description                                                                                                                                                                                                                                                                   |
| ---------------- | ----------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actions`        | `PageAction[]`                      |          | Ghost buttons, or links for those with an `href`, the last one the page's main action. While the page is open, the command palette lists them under the title or their `group`, and their shortcuts work. When they don't fit, the others move into a menu, first ones first. |
| `aside`          | `React.ReactNode`                   |          | Beside the page, such as the record's `RecordDetails`, or under the header on a small screen                                                                                                                                                                                  |
| `back`           | `Pick<PageTab, "label" \| "href">`  |          | Before the title, "← Customers", a link back to where the page belongs, such as a record's list, `{ label, href }`, through the provider's `linkComponent`                                                                                                                    |
| `children`       | `React.ReactNode`                   |          | The page, such as `Panel`s                                                                                                                                                                                                                                                    |
| `currentPath`    | `string`                            |          | The current path, whose tab is marked current, as in `SidebarNav`                                                                                                                                                                                                             |
| `description`    | `React.ReactNode`                   |          | After the title, such as an identifier and dates, or under it when it doesn't fit beside                                                                                                                                                                                      |
| `headerProps`    | `Partial<PageHeaderProps>`          |          | `PageHeader`'s other props, such as its labels, its title's `order` and its `children`, before its main action                                                                                                                                                                |
| `nextHref`       | `string`                            |          | Adds an arrow to the record after and the `j` key                                                                                                                                                                                                                             |
| `previousHref`   | `string`                            |          | Adds an arrow to the record before and the `k` key, through the provider's `linkComponent`                                                                                                                                                                                    |
| `recordPosition` | `{ index: number; total: number; }` |          | The record, from 0, among the ones the arrows step through, such as its list's matches                                                                                                                                                                                        |
| `status`         | `React.ReactNode`                   |          | Beside the title, such as a `StatusBadge` or a `StatusMenu`                                                                                                                                                                                                                   |
| `tabs`           | `PageTab[]`                         |          | Under the title, links to the sections of the page, such as a record's overview and activity, each `{ label, href, badge }`                                                                                                                                                   |
| `title`          | `React.ReactNode`                   | required |                                                                                                                                                                                                                                                                               |

<!-- props:end -->

## Styles API

| Selector  | Element                       |
| --------- | ----------------------------- |
| `root`    | The wrapper                   |
| `header`  | The `PageHeader`              |
| `body`    | The page and the side column  |
| `content` | The page, from `children`     |
| `aside`   | The side column, from `aside` |
