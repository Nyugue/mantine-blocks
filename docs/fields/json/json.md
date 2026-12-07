# JSON

<!-- description: Structured data kept as is: shown as code, edited as text that must parse -->

A `json` field holds any JSON value, such as a webhook's payload or free metadata. Tables show it as one line of code, and forms edit it with Mantine's `JsonInput`, which keeps the last text that parses.

```tsx
const fields = [{ name: "metadata", label: "Metadata", type: "json" }];
```
