# FavoriteToggle

<!-- description: A star that adds a page to the user's favorites, which a sidebar lists, kept in the browser's local storage unless BlocksProvider's stores say otherwise -->

```tsx
import { FavoriteToggle } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from FavoriteToggle.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                                        | Default                   | Description                                         |
| -------------- | ------------------------------------------- | ------------------------- | --------------------------------------------------- |
| `addLabel`     | `string`                                    | `"Add to favorites"`      |                                                     |
| `href`         | `string`                                    | required                  | Where the favorite leads, which also tells it apart |
| `label`        | `string`                                    | required                  | The page's name, as a sidebar lists it              |
| `removeLabel`  | `string`                                    | `"Remove from favorites"` |                                                     |
| `tooltipProps` | `Omit<TooltipProps, "label" \| "children">` |                           | Props passed to the Tooltip                         |

<!-- props:end -->
