# UserChip

<!-- description: Who someone is or who did something: a person's avatar and name, with their email if you like, or a system job or an API key -->

```tsx
import { UserChip } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## System jobs and API keys

<!-- demo:actors -->

## Props

<!-- props:start -->

<!-- Generated from UserChip.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop          | Type              | Default     | Description                                                             |
| ------------- | ----------------- | ----------- | ----------------------------------------------------------------------- |
| `apiKeyLabel` | `string`          | `"API key"` | Accessible name of an API key's icon                                    |
| `children`    | `React.ReactNode` |             | Shown under the name in place of the email, such as who a job acted for |
| `size`        | `MantineSize`     | `"sm"`      | Size of the avatar                                                      |
| `systemLabel` | `string`          | `"System"`  | Accessible name of a system job's icon                                  |
| `user`        | `UserChipUser`    | required    | Who it is: a person, a system job or an API key                         |
| `withEmail`   | `boolean`         |             | Shows the email under the name                                          |

<!-- props:end -->
