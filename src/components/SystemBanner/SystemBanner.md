# SystemBanner

<!-- description: A strip across the app that says it's not the usual session, such as staff acting as a customer or a staging environment -->

```tsx
import { SystemBanner } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SystemBanner.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop       | Type               | Default                                                              | Description                                                                                                           |
| ---------- | ------------------ | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `action`   | `React.ReactNode`  |                                                                      | At the end, such as a button to stop impersonating                                                                    |
| `children` | `React.ReactNode`  | required                                                             | The message                                                                                                           |
| `icon`     | `React.ReactNode`  | `a user with a shield for impersonation, a flask for an environment` |                                                                                                                       |
| `kind`     | `SystemBannerKind` | required                                                             | Impersonation is filled, so staff can't miss that they act as someone else; an environment, such as staging, is light |

<!-- props:end -->
