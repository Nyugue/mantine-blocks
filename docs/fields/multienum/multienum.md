# Multi-enum

<!-- description: Several of a list of values: shown by their labels or as status badges, filtered by a checklist -->

A `multienum` field holds a list of its `options`' values. Tables show their labels, or `StatusBadge`s with a `statusNamespace`, forms edit it with Mantine's `MultiSelect`, and `EnumFilter` keeps records that have any of the picked values.

```tsx
const fields = [{ name: "channels", label: "Channels", type: "multienum", options: channels, filterable: true }];
```
