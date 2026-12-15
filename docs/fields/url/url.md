# URL

<!-- description: A web address: shown as a link, checked before a form saves -->

A `url` field holds a web address.

```tsx
const fields = [{ name: "website", type: "url" }];
```

## Display

A link that opens in a new tab. Anything other than an `http` or `https` address shows as text.

<!-- demo:display -->

## Filter

Filter with `TextFilter`: contains, is, or is not.

```tsx
import { TextFilter } from "mantine-blocks";
```

<!-- demo:TextFilter/usage -->

## Input

Mantine's `TextInput` with `type="url"`. A form refuses a value that isn't an `http` or `https` address.

<!-- demo:input -->
