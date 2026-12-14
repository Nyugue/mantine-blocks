# Time

<!-- description: A time of day: shown as the locale writes it, picked from a time input -->

A `time` field holds a time of day as `HH:mm` or `HH:mm:ss`. Its `min` and `max` bound the input.

```tsx
const fields = [{ name: "opensAt", type: "time", min: "06:00", max: "22:00" }];
```

## Display

`formatTime`, in the provider's locale.

<!-- demo:display -->

## Filter

None: filter bars leave it out.

## Input

Mantine's `TimePicker`.

<!-- demo:input -->
