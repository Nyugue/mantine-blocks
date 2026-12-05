# CommandPalette

<!-- description: The CommandPalette of mantine-blocks, which also opens a pasted id: the resource whose meta.idPrefix starts it lists the record first, and picking it opens its show route -->

```tsx
import { CommandPalette } from "mantine-blocks/refine";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from CommandPalette.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                   | Type                                                                                                                                 | Default                                                | Description                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `calculatorHint`       | `string`                                                                                                                             | `"Type a calculation with +, −, *, / and parentheses"` | Shown until the calculation is complete                                            |
| `calculatorLabel`      | `string`                                                                                                                             | `"Calculator"`                                         | Heads the calculation, and lists the calculator as a command                       |
| `children`             | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined` |                                                        | A trigger, such as a search button in the header, which opens the palette on click |
| `copyFailedLabel`      | `string`                                                                                                                             | `"Couldn't copy the result"`                           |                                                                                    |
| `copyResultLabel`      | `string`                                                                                                                             | `"Copy the result"`                                    |                                                                                    |
| `emptyLabel`           | `(query: string) => ReactNode`                                                                                                       | `` (query) => `Nothing matches "${query}"` ``          |                                                                                    |
| `navigation`           | `SidebarNavSection[]`                                                                                                                |                                                        | The same sections as `SidebarNav`, listed as places to go                          |
| `navigationLabel`      | `string`                                                                                                                             | `"Go to"`                                              | Heads the places from `navigation`                                                 |
| `onSelectRecord`       | `(record: EntityOption) => void`                                                                                                     |                                                        | Runs when a record is picked, such as to open it                                   |
| `placeholder`          | `string`                                                                                                                             | `"Search or run a command"`                            | Placeholder and accessible name of the search                                      |
| `recentLabel`          | `string`                                                                                                                             | `"Recent"`                                             |                                                                                    |
| `recents`              | `EntityOption[]`                                                                                                                     |                                                        | Listed before anything is typed                                                    |
| `recordsLabel`         | `string`                                                                                                                             | `"Records"`                                            | Heads the records that `search` finds                                              |
| `search`               | `(query: string) => Promise<EntityOption[]>`                                                                                         |                                                        | Finds records for the typed text, usually through your API, and lists them first   |
| `searchingLabel`       | `React.ReactNode`                                                                                                                    | `"Searching"`                                          |                                                                                    |
| `shortcut`             | `Shortcut \| null`                                                                                                                   | `"mod+K"`                                              | Opens the palette. `null` leaves opening to the trigger.                           |
| `shortcutLabel`        | `string`                                                                                                                             | `"Open the command palette"`                           | Describes the palette's shortcut in the shortcuts dialog                           |
| `shortcutsLabel`       | `string`                                                                                                                             | `"Keyboard shortcuts"`                                 | Opens the `ShortcutsDialog`, listed while one is mounted                           |
| `thenLabel`            | `string`                                                                                                                             | `"then"`                                               | Between the keys of a place's `shortcut`                                           |
| `unknownVariableLabel` | `(name: string) => string`                                                                                                           | `` (name) => `No variable is called @${name}` ``       |                                                                                    |
| `variables`            | `CalculatorVariable[]`                                                                                                               |                                                        | Values a calculation can use, typed as `@name`, such as amounts on the page        |
| `variablesLabel`       | `string`                                                                                                                             | `"Variables"`                                          | Heads the variables that match what's typed after `@`                              |
| `withCalculator`       | `boolean`                                                                                                                            |                                                        | Turns a search that starts with `=` into a calculation, whose result Enter copies  |

<!-- props:end -->
