# BulkEditor

<!-- description: Changes one field on the selected records, or on everything that matches, after a preview of the change -->

```tsx
import { BulkEditor } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from BulkEditor.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                                                                                                                 | Default                                                                                       | Description                                                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `applyLabel`     | `(count: number, formatted: string) => string`                                                                                       | `` (count, formatted) => `Update ${formatted}` ``                                             |                                                                                                                                               |
| `cancelLabel`    | `string`                                                                                                                             | `"Cancel"`                                                                                    |                                                                                                                                               |
| `children`       | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined` |                                                                                               | The trigger, usually a button, which opens the editor on click                                                                                |
| `closeLabel`     | `string`                                                                                                                             | `"Close"`                                                                                     | Accessible name of the close button                                                                                                           |
| `errorMessage`   | `React.ReactNode`                                                                                                                    | `"That didn't work. Try again."`                                                              | Shown when `onApply` throws something other than an Error                                                                                     |
| `fieldLabel`     | `string`                                                                                                                             | `"Field"`                                                                                     |                                                                                                                                               |
| `fields`         | `string[]`                                                                                                                           | required                                                                                      | Names of the scope's fields it can change, each holding a single value                                                                        |
| `moreLabel`      | `(count: number, formatted: string) => string`                                                                                       | `` (count, formatted) => `And ${formatted} more` ``                                           | Follows the preview when more records change than it shows                                                                                    |
| `onApply`        | `(change: { field: string; value: unknown; target: SelectionTarget<Row>; }) => unknown`                                              | required                                                                                      | Runs on apply, with the records that change or everything that matches. The editor stays open while it runs and shows the error if it throws. |
| `onClose`        | `() => void`                                                                                                                         |                                                                                               |                                                                                                                                               |
| `onOpen`         | `() => void`                                                                                                                         |                                                                                               | Runs when the trigger asks to open it                                                                                                         |
| `opened`         | `boolean`                                                                                                                            |                                                                                               | Opens it from the app's own state, such as a menu item                                                                                        |
| `recordLabel`    | `(record: Row) => string`                                                                                                            |                                                                                               | Names each record in the preview of the change                                                                                                |
| `selection`      | `Pick<RecordSelection<Row>, "props" \| "clear" \| "target" \| "count">`                                                              | required                                                                                      | From `useRecordSelection`                                                                                                                     |
| `title`          | `(count: number, formatted: string) => ReactNode`                                                                                    | `` (count, formatted) => `Edit ${formatted} selected` ``                                      |                                                                                                                                               |
| `unchangedLabel` | `(count: number, formatted: string) => string`                                                                                       | `` (count, formatted) => `${formatted} already ${count === 1 ? "has" : "have"} this value` `` |                                                                                                                                               |
| `valueLabel`     | `string`                                                                                                                             | `"New value"`                                                                                 |                                                                                                                                               |

<!-- props:end -->

## Styles API

| Selector   | Element                              |
| ---------- | ------------------------------------ |
| `body`     | The modal's content                  |
| `controls` | The field and its new value          |
| `preview`  | The table of the records that change |
| `error`    | The error, when `onApply` throws     |
| `actions`  | The cancel and apply buttons         |
