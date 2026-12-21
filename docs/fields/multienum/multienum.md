# Multi-enum

<!-- description: Several of a list of values: shown by their labels or as status badges, filtered by a checklist -->

A `multienum` field holds a list of its `options`' values.

```tsx
const fields = [{ name: "channels", label: "Channels", type: "multienum", options: channels, filterable: true }];
```

## Display

The options' labels, or with a `statusNamespace` or colours, `StatusBadge`s: those that fit on one line, then "+N" naming the rest in a tooltip.

<!-- demo:display -->

## Filter

The [`enum`](fields/enum) type's `EnumFilter`, which keeps records that have any of the picked values.

<!-- demo:EnumFilter/usage -->

## Input

Mantine's `MultiSelect` of its `options`.

<!-- demo:input -->
