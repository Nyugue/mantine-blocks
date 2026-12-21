# SidebarNav

<!-- description: An app's navigation in sections, with counts and groups, that marks the current page from its path -->

```tsx
import { SidebarNav } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SidebarNav.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                                                                         | Default                                 | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------- | ---------------------------------------------------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actionsLabel` | `(label: string) => string`                                                  | `` (label) => `Actions for ${label}` `` | Names a link's menu of `actions`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `collapsed`    | `boolean`                                                                    |                                         | Shows icons only, with each label in a tooltip and groups as menus, such as from `useAppFrame`                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `currentPath`  | `string`                                                                     |                                         | The current page's path, from your router. The item whose `matchPath` or `href` is its longest prefix is the current page.                                                                                                                                                                                                                                                                                                                                                                                       |
| `label`        | `string`                                                                     | `"Main navigation"`                     | Accessible name of the navigation                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `onNavigate`   | `(item: SidebarNavItem, event: MouseEvent<HTMLElement, MouseEvent>) => void` |                                         | Runs when a link is clicked, such as to close the navigation on a phone                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `sections`     | `SidebarNavSection[]`                                                        | required                                | Each `{ label, items, collapsible }`, where an item is `{ label, href, matchPath, icon, badge, items, defaultOpened, keywords, shortcut, actions }`. `matchPath` keeps an item current on every page under it, `badge` shows a count, `items` makes it a group, which `defaultOpened` starts open, and a link's `actions`, each `{ label, icon, run }`, open from its \"…\" button, a right-click or Shift+F10. `CommandPalette` finds an item by its `keywords` and shows its `shortcut`, which your app binds. |

<!-- props:end -->
