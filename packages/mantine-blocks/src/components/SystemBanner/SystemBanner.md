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

| Prop           | Type                              | Default                                                                              | Description                                                                                                                                                                                                                             |
| -------------- | --------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `action`       | `ReactNode \| SystemBannerAction` |                                                                                      | At the end, such as a button to stop impersonating: `{ label, run }` or `{ label, href }` for a button in the banner's tone, or any content. `run` may be async: the button stays pending, and the banner shows the error if it throws. |
| `children`     | `React.ReactNode`                 | required                                                                             | The message                                                                                                                                                                                                                             |
| `errorMessage` | `React.ReactNode`                 | `"That didn't work. Try again."`                                                     | Shown when the action's `run` throws something other than an Error                                                                                                                                                                      |
| `icon`         | `React.ReactNode`                 | `a user with a shield for impersonation, a flask for an environment, none otherwise` |                                                                                                                                                                                                                                         |
| `kind`         | `SystemBannerKind`                |                                                                                      | Impersonation is filled, so staff can't miss that they act as someone else; an environment, such as staging, is light. Without it, the banner is light.                                                                                 |
| `tone`         | `Tone`                            | `"danger" for impersonation, "info" otherwise`                                       |                                                                                                                                                                                                                                         |

<!-- props:end -->

## Styles API

| Selector  | Element                    |
| --------- | -------------------------- |
| `root`    | The banner, an `Alert`     |
| `inner`   | The message and the action |
| `message` | The message                |
| `action`  | The action at the end      |
