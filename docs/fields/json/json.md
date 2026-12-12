# JSON

<!-- description: Structured data kept as is: shown as code, edited as text that must parse -->

A `json` field holds any JSON value, such as a webhook's payload or free metadata.

```tsx
const fields = [{ name: "metadata", label: "Metadata", type: "json" }];
```

## Display

One line of code.

<!-- demo:display -->

## Filter

None: filter bars leave it out.

## Input

Mantine's `JsonInput`, which keeps the last text that parses.

<!-- demo:input -->
