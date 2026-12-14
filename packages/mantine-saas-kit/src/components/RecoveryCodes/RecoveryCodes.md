# RecoveryCodes

<!-- description: The one-time codes that sign in without the authenticator app, to copy, download or regenerate -->

```tsx
import { RecoveryCodes } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from RecoveryCodes.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                    | Type              | Default                                                                                                                   | Description                                                                                                                     |
| ----------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `codes`                 | `string[]`        | required                                                                                                                  | Each signs in once in place of the authenticator app                                                                            |
| `copiedLabel`           | `string`          | `"Copied"`                                                                                                                |                                                                                                                                 |
| `copyLabel`             | `string`          | `"Copy all"`                                                                                                              |                                                                                                                                 |
| `description`           | `React.ReactNode` | `"Each code signs you in once if you lose your authenticator app. Keep them somewhere safe, such as a password manager."` |                                                                                                                                 |
| `downloadLabel`         | `string`          | `"Download"`                                                                                                              |                                                                                                                                 |
| `fileName`              | `string`          | `"recovery-codes.txt"`                                                                                                    | Name of the downloaded file                                                                                                     |
| `onRegenerate`          | `() => unknown`   |                                                                                                                           | Adds a confirmed action that replaces the codes. It may be async: the confirmation stays open and shows the error if it throws. |
| `regenerateConsequence` | `React.ReactNode` | `"Your current codes stop working. Save the new ones before you leave this page."`                                        |                                                                                                                                 |
| `regenerateLabel`       | `string`          | `"Regenerate codes"`                                                                                                      | The button and the confirmation's title                                                                                         |

<!-- props:end -->

## Styles API

| Selector      | Element                                     |
| ------------- | ------------------------------------------- |
| `root`        | The wrapper                                 |
| `description` | The text above the codes                    |
| `codes`       | The frame around the codes, a numbered list |
| `code`        | Each code                                   |
| `actions`     | The copy, download and regenerate buttons   |
