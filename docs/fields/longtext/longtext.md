# Long text

<!-- description: Text over several lines: cut to one line in tables, edited in a textarea -->

A `longtext` field holds text that runs over several lines, such as a note. Tables cut it to one line, forms edit it with Mantine's `Textarea`, and its filter looks for text in it.

```tsx
const fields = [{ name: "notes", label: "Notes", type: "longtext" }];
```
