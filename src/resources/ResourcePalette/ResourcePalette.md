# ResourcePalette

<!-- description: A CommandPalette that also opens a pasted id: it lists first the record of each resource whose idPattern matches, and picking one opens its show page -->

```tsx
import { ResourcePalette } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ResourcePalette.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                   | Type                                                                                                                                 | Default                                                | Description                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `calculatorHint`       | `string`                                                                                                                             | `"Type a calculation with +, −, *, / and parentheses"` | Shown until the calculation is complete                                            |
| `calculatorLabel`      | `string`                                                                                                                             | `"Calculator"`                                         | Heads the calculation, and lists the calculator as a command                       |
| `children`             | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined` |                                                        | A trigger, such as a search button in the header, which opens the palette on click |
| `copyFailedLabel`      | `string`                                                                                                                             | `"Couldn't copy the result"`                           |                                                                                    |
| `copyResultLabel`      | `string`                                                                                                                             | `"Copy the result"`                                    |                                                                                    |
| `navigation`           | `SidebarNavSection[]`                                                                                                                |                                                        | The same sections as `SidebarNav`, listed as places to go                          |
| `navigationLabel`      | `string`                                                                                                                             | `"Go to"`                                              | Heads the places from `navigation`                                                 |
| `nothingFoundLabel`    | `(query: string) => string`                                                                                                          | `` (query) => `Nothing matches "${query}"` ``          |                                                                                    |
| `onSelectRecord`       | `(record: CommandPaletteRecord) => void`                                                                                             |                                                        | Runs when a record without an `href` is picked, such as to open it                 |
| `placeholder`          | `string`                                                                                                                             | `"Search or run a command"`                            | Placeholder and accessible name of the search                                      |
| `recentLabel`          | `string`                                                                                                                             | `"Recent"`                                             |                                                                                    |
| `recents`              | `CommandPaletteRecord[]`                                                                                                             |                                                        | Listed before anything is typed                                                    |
| `recordsLabel`         | `string`                                                                                                                             | `"Records"`                                            | Heads the records that `search` finds                                              |
| `renderRecord`         | `(record: CommandPaletteRecord, state: { query: string; }) => ReactNode`                                                             |                                                        | Draws a record's row, in place of its avatar, name, description and status         |
| `search`               | `(query: string) => Promise<CommandPaletteRecord[]>`                                                                                 |                                                        | Finds records for the typed text, usually through your API, and lists them first   |
| `searchingLabel`       | `string`                                                                                                                             | `"Searching"`                                          |                                                                                    |
| `shortcut`             | `Shortcut \| null`                                                                                                                   | `"mod+K"`                                              | Opens the palette. `null` leaves opening to the trigger.                           |
| `shortcutLabel`        | `string`                                                                                                                             | `"Open the command palette"`                           | Describes the palette's shortcut in the shortcuts dialog                           |
| `shortcutsLabel`       | `string`                                                                                                                             | `"Keyboard shortcuts"`                                 | Opens the `ShortcutsDialog`, listed while one is mounted                           |
| `thenLabel`            | `string`                                                                                                                             | `"then"`                                               | Between the keys of a place's `shortcut`                                           |
| `unknownVariableLabel` | `(name: string) => string`                                                                                                           | `` (name) => `No variable is called @${name}` ``       |                                                                                    |
| `variables`            | `CalculatorVariable[]`                                                                                                               |                                                        | Values a calculation can use, typed as `@name`, such as amounts on the page        |
| `variablesLabel`       | `string`                                                                                                                             | `"Variables"`                                          | Heads the variables that match what's typed after `@`                              |
| `withCalculator`       | `boolean`                                                                                                                            |                                                        | Turns a search that starts with `=` into a calculation, whose result Enter copies  |

<!-- props:end -->
