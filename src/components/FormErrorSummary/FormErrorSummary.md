# FormErrorSummary

<!-- description: The form's errors at its top after a failed submit, each a link that focuses its field -->

```tsx
import { FormErrorSummary } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from FormErrorSummary.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop         | Type                                              | Default                                                                                           | Description                                                                                                                  |
| ------------ | ------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `errors`     | `Record<string, ReactNode>`                       | required                                                                                          | A message per field path, such as `form.errors`. Each message names its field, since the summary shows it without the label. |
| `titleLabel` | `(count: number, formatted: string) => ReactNode` | `` (count, formatted) => count === 1 ? "There's 1 problem" : `There are ${formatted} problems` `` |                                                                                                                              |

<!-- props:end -->
