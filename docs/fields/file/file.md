# File

<!-- description: One file a form uploads -->

A `file` field holds a `File`.

```tsx
const fields = [{ name: "contract", label: "Contract", type: "file", accept: "application/pdf" }];
```

## Display

The file's name.

<!-- demo:display -->

## Filter

None: filter bars leave it out.

## Input

Mantine's `FileInput`, offering what `accept` allows.

<!-- demo:input -->
