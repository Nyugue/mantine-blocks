# Long text

<!-- description: Text over several lines: cut to one line in tables, edited in a textarea -->

A `longtext` field holds text that runs over several lines, such as a note.

```tsx
const fields = [{ name: "notes", label: "Notes", type: "longtext" }];
```

## Display

Cut to one line with `TruncatedText`.

<!-- demo:display -->

## Filter

The [`text`](fields/text) type's `TextFilter`, which looks for text in it.

<!-- demo:TextFilter/usage -->

## Input

Mantine's `Textarea`.

<!-- demo:input -->
