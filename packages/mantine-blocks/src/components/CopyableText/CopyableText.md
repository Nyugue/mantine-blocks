# CopyableText

<!-- description: Text with a copy-to-clipboard button, such as an identifier -->

```tsx
import { CopyableText } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from CopyableText.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                                                                     | Default           | Description                                                                                         |
| ----------------- | ------------------------------------------------------------------------ | ----------------- | --------------------------------------------------------------------------------------------------- |
| `copiedLabel`     | `string`                                                                 | `"Copied"`        | Accessible name, tooltip and screen reader announcement once copied                                 |
| `copyButtonProps` | `Omit<ActionIconProps, "children"> & ElementProps<"button", "children">` |                   | Props passed to the copy button, a Mantine ActionIcon                                               |
| `copyLabel`       | `string`                                                                 | `"Copy"`          | Accessible name and tooltip of the button                                                           |
| `failedLabel`     | `string`                                                                 | `"Couldn't copy"` | Shown when the browser refuses to copy                                                              |
| `monospace`       | `boolean`                                                                | `false`           | Shows the value in the monospace font, such as for an identifier                                    |
| `onCopy`          | `(value: string) => void`                                                |                   | Called when the copy button is clicked                                                              |
| `size`            | `MantineSize`                                                            | `"sm"`            | Font size of the value and size of the button                                                       |
| `timeout`         | `number`                                                                 | `2000`            | How long the copied state lasts, in milliseconds                                                    |
| `tooltipProps`    | `Omit<TooltipProps, "label" \| "children">`                              |                   | Props passed to the Tooltip                                                                         |
| `value`           | `string \| number \| null`                                               | required          | The text to show and copy, cut in the middle when it doesn't fit. A dash and no button without one. |
| `withTooltip`     | `boolean`                                                                | `true`            | Shows the button's label in a tooltip                                                               |

<!-- props:end -->

## Styles API

| Selector | Element         |
| -------- | --------------- |
| `root`   | The wrapper     |
| `value`  | The text        |
| `button` | The copy button |
