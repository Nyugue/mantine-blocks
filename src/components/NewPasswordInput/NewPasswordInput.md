# NewPasswordInput

<!-- description: Password field with a checklist of rules under it, from passwordRules in core or your own -->

```tsx
import { NewPasswordInput } from "mantine-blocks";
import { passwordRules } from "mantine-blocks/core";
```

## Usage

<!-- demo:usage -->

## With @mantine/form

<!-- demo:withForm -->

## Props

<!-- props:start -->

<!-- Generated from NewPasswordInput.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type             | Default     | Description                                                                                           |
| -------------- | ---------------- | ----------- | ----------------------------------------------------------------------------------------------------- |
| `defaultValue` | `string`         |             |                                                                                                       |
| `passedLabel`  | `string`         | `"done"`    | Read after a rule the password meets                                                                  |
| `pendingLabel` | `string`         | `"not yet"` | Read after a rule it doesn't meet yet                                                                 |
| `rules`        | `PasswordRule[]` | required    | Listed under the field, such as `passwordRules.minLength(12)` from core or your own `{ label, test }` |
| `value`        | `string`         |             |                                                                                                       |

<!-- props:end -->
