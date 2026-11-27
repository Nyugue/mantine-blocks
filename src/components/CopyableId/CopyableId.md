# CopyableId

<!-- description: Monospace identifier with a copy-to-clipboard button -->

An identifier in the monospace font, with a button that copies it.

```tsx
import { CopyableId } from "mantine-blocks";
```

## Usage

The button confirms the copy for two seconds, in its tooltip and accessible name, and announces it to screen readers. If the browser refuses the clipboard, it says so instead. One click on the value selects all of it, so copying by hand still works.

<!-- demo:usage -->


## Props

<!-- props:start -->

<!-- Generated from CopyableId.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                                                                     | Default           | Description                                                                        |
| -------------- | ------------------------------------------------------------------------ | ----------------- | ---------------------------------------------------------------------------------- |
| `buttonProps`  | `Omit<ActionIconProps, "children"> & ElementProps<"button", "children">` |                   | Props passed to the copy button, a Mantine ActionIcon                              |
| `copiedLabel`  | `string`                                                                 | `'Copied'`        | Accessible name, tooltip and screen reader announcement once copied                |
| `copyLabel`    | `string`                                                                 | `'Copy'`          | Accessible name and tooltip of the button                                          |
| `failedLabel`  | `string`                                                                 | `"Couldn't copy"` | Shown when the browser refuses to copy. The value stays selectable with one click. |
| `onCopy`       | `(value: string) => void`                                                |                   | Called once the value is on the clipboard                                          |
| `size`         | `MantineSize`                                                            | `'sm'`            | Font size of the value and size of the button                                      |
| `timeout`      | `number`                                                                 | `2000`            | How long the copied state lasts, in milliseconds                                   |
| `tooltipProps` | `Omit<TooltipProps, "label" \| "children">`                              |                   | Props passed to the Tooltip                                                        |
| `value`        | `string`                                                                 | required          | The identifier to show and copy                                                    |
| `withTooltip`  | `boolean`                                                                | `true`            | Shows the button's label in a tooltip                                              |

<!-- props:end -->

## Styles API

| Selector | Element         |
| -------- | --------------- |
| `root`   | The wrapper     |
| `value`  | The identifier  |
| `button` | The copy button |

| CSS variable       | Selector | Set by |
| ------------------ | -------- | ------ |
| `--copyable-id-fz` | `root`   | `size` |
