# SettingsLayout

<!-- description: Settings pages beside their navigation, or on a narrow screen the list first, then one page with a link back -->

```tsx
import { SettingsLayout } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SettingsLayout.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop          | Type                                                                         | Default      | Description                                                                                    |
| ------------- | ---------------------------------------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------- |
| `backHref`    | `string`                                                                     | required     | The settings' own path. On a narrow screen it lists the pages, and each page links back to it. |
| `backLabel`   | `string`                                                                     | `"Settings"` | Names the navigation and the link back to it                                                   |
| `children`    | `React.ReactNode`                                                            |              | The current page                                                                               |
| `currentPath` | `string`                                                                     |              | The current page's path, from your router                                                      |
| `onNavigate`  | `(item: SidebarNavItem, event: MouseEvent<HTMLElement, MouseEvent>) => void` |              | Runs when a link is clicked, the one back to the list included                                 |
| `sections`    | `SidebarNavSection[]`                                                        | required     | The settings pages, as for `SidebarNav`                                                        |

<!-- props:end -->
