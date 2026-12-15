# Email

<!-- description: An email address: shown as a link that writes to it, checked before a form saves -->

An `email` field holds an email address.

```tsx
const fields = [{ name: "billingEmail", type: "email", filterable: true }];
```

## Display

A `mailto:` link.

<!-- demo:display -->

## Filter

Filter with `TextFilter`: contains, is, or is not.

```tsx
import { TextFilter } from "mantine-blocks";
```

<!-- demo:TextFilter/usage -->

## Input

Mantine's `TextInput` with `type="email"`. A form refuses a value the browser's own rule for that input refuses; only a confirmation email proves the address works.

<!-- demo:input -->
