# Phone

<!-- description: A phone number: shown as a link that calls it, typed with its country -->

A `phone` field holds a number as digits after a `+`, such as `+33612345678`.

```tsx
const fields = [{ name: "phone", type: "phone" }];
```

## Display

A `tel:` link.

<!-- demo:display -->

## Filter

`TextFilter`: contains, is, or is not.

## Input

Mantine's `PhoneInput`, which formats the number for its country. The number itself isn't checked.

<!-- demo:input -->
