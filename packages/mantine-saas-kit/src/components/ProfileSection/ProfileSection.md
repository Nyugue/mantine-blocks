# ProfileSection

<!-- description: The user's own profile in account settings: their picture, to upload or remove, and their name and email, saved together -->

```tsx
import { ProfileSection } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ProfileSection.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                  | Type                                 | Default                                          | Description                                                                                                                                                                         |
| --------------------- | ------------------------------------ | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `avatar`              | `string \| null`                     |                                                  | URL of the user's picture. Without it, the avatar shows the name's initials.                                                                                                        |
| `defaultValues`       | `ProfileValues`                      |                                                  | The saved profile, which the fields start with                                                                                                                                      |
| `emailDescription`    | `React.ReactNode`                    |                                                  | Under the email field, such as what changing it does                                                                                                                                |
| `emailLabel`          | `string`                             | `"Email"`                                        |                                                                                                                                                                                     |
| `errorMessage`        | `React.ReactNode`                    | `"That didn't work. Try again."`                 | Shown when a callback throws something other than an Error                                                                                                                          |
| `invalidEmailMessage` | `React.ReactNode`                    | `"Enter an email address like name@company.com"` |                                                                                                                                                                                     |
| `missingNameMessage`  | `React.ReactNode`                    | `"Enter your name"`                              |                                                                                                                                                                                     |
| `nameLabel`           | `string`                             | `"Name"`                                         |                                                                                                                                                                                     |
| `onAvatarChange`      | `(file: File \| null) => unknown`    |                                                  | Adds buttons to upload a picture and, while there's one, to remove it, which passes `null`. It may be async: the button stays pending and the section shows the error if it throws. |
| `onSubmit`            | `(values: ProfileValues) => unknown` | required                                         | Saves the profile. It may be async: the button stays pending and the section shows the error if it throws.                                                                          |
| `removeLabel`         | `string`                             | `"Remove picture"`                               |                                                                                                                                                                                     |
| `saveLabel`           | `string`                             | `"Save"`                                         |                                                                                                                                                                                     |
| `uploadLabel`         | `string`                             | `"Upload a picture"`                             |                                                                                                                                                                                     |

<!-- props:end -->

## Styles API

| Selector         | Element                                              |
| ---------------- | ---------------------------------------------------- |
| `root`           | The form                                             |
| `picture`        | The avatar and its buttons                           |
| `avatar`         | The avatar                                           |
| `pictureActions` | The buttons that upload and remove a picture         |
| `pictureError`   | The error of an upload or a removal that didn't work |
| `fields`         | The name and email fields                            |
| `error`          | The error of a save that didn't work                 |
| `actions`        | The save button                                      |
