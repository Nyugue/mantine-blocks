# KanbanBoard

<!-- description: Items in columns, which a drag or the arrow keys move from one column to another -->

```tsx
import { KanbanBoard } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from KanbanBoard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                  | Default                                          | Description                                                                                                                                                                 |
| ---------------- | ------------------------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `columnOf`       | `(item: Item) => Column`              | required                                         |                                                                                                                                                                             |
| `columns`        | `KanbanColumn<Column>[]`              | required                                         | In order, left to right                                                                                                                                                     |
| `errorMessage`   | `React.ReactNode`                     | `"That didn't work. Try again."`                 | Shown when `onMove` throws something other than an Error                                                                                                                    |
| `itemKey`        | `(item: Item) => string \| number`    | `(item) => item.id`                              |                                                                                                                                                                             |
| `items`          | `Item[]`                              | required                                         | In the order each column lists them                                                                                                                                         |
| `movedLabel`     | `(column: string) => string`          | `` (column) => `Moved to ${column}` ``           | Announced after a move with the keyboard                                                                                                                                    |
| `moveHint`       | `string`                              | `"Drag, or press the left and right arrow keys"` | How to move a card, for screen readers                                                                                                                                      |
| `moves`          | `Partial<Record<Column, Column[]>>`   | `any column to any other`                        | The columns a card in each column can move to. A column it leaves out can't move its cards.                                                                                 |
| `nextLabel`      | `string`                              | `"Move the card to the next column"`             |                                                                                                                                                                             |
| `onCardClick`    | `(item: Item) => void`                |                                                  | Runs on a click on a card, or Enter, such as to open it                                                                                                                     |
| `onMove`         | `(item: Item, to: Column) => unknown` | required                                         | Runs when a card is dropped on another column or moved with the arrow keys. The card shows in its new column while it runs, and goes back and shows the error if it throws. |
| `previousLabel`  | `string`                              | `"Move the card to the previous column"`         |                                                                                                                                                                             |
| `renderCard`     | `(item: Item) => ReactNode`           | required                                         |                                                                                                                                                                             |
| `shortcutsGroup` | `string`                              | `"Board"`                                        | Groups the arrow keys in the shortcuts dialog                                                                                                                               |

<!-- props:end -->
