# Tags

<!-- description: Free labels on a record: shown as pills, typed one by one -->

A `tags` field holds a list of free text labels.

```tsx
const fields = [{ name: "labels", label: "Labels", type: "tags" }];
```

## Display

Its labels, as pills: those that fit on one line, then "+N" naming the rest in a tooltip.

<!-- demo:display -->

## Filter

None, since the values aren't known ahead: filter bars leave it out.

## Input

Mantine's `TagsInput`.

<!-- demo:input -->
