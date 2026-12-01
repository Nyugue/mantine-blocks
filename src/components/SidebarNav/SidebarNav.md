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

| Prop          | Type                                                                         | Default             | Description                                                                                                 |
| ------------- | ---------------------------------------------------------------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------- |
| `currentPath` | `string`                                                                     |                     | The current page's path, from your router. The item whose `href` is its longest prefix is the current page. |
| `label`       | `string`                                                                     | `"Main navigation"` | Accessible name of the navigation                                                                           |
| `onNavigate`  | `(item: SidebarNavItem, event: MouseEvent<HTMLElement, MouseEvent>) => void` |                     | Runs when a link is clicked, such as to close the navigation on a phone                                     |
| `sections`    | `SidebarNavSection[]`                                                        | required            |                                                                                                             |

<!-- props:end -->
