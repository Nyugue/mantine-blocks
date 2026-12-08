# File

<!-- description: One file a form uploads -->

A `file` field holds a `File`, picked in a form with Mantine's `FileInput`, and `accept` limits what it offers. Tables show the file's name.

```tsx
const fields = [{ name: "contract", label: "Contract", type: "file", accept: "application/pdf" }];
```
