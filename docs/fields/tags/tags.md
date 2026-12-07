# Tags

<!-- description: Free labels on a record: shown as pills, typed one by one -->

A `tags` field holds a list of free text labels. Tables show them as pills and forms edit them with Mantine's `TagsInput`. It has no filter, since the values aren't known ahead.

```tsx
const fields = [{ name: "labels", label: "Labels", type: "tags" }];
```
