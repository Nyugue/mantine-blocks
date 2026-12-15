# MfaSetup

<!-- description: A dialog that turns on two-factor authentication: a QR code and its key for the authenticator app, then the code it shows -->

```tsx
import { MfaSetup } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from MfaSetup.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                                                                                                                                 | Default                                                                                         | Description                                                                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `cancelLabel`       | `string`                                                                                                                             | `"Cancel"`                                                                                      |                                                                                                                                                                                |
| `children`          | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined` |                                                                                                 | The trigger, usually a button, which opens the dialog on click                                                                                                                 |
| `closeLabel`        | `string`                                                                                                                             | `"Close"`                                                                                       | Accessible name of the close button                                                                                                                                            |
| `codeLabel`         | `string`                                                                                                                             | `"Code"`                                                                                        | Read before each digit's position, such as "Code 1 of 6"                                                                                                                       |
| `codeLength`        | `number`                                                                                                                             | `6`                                                                                             |                                                                                                                                                                                |
| `errorMessage`      | `React.ReactNode`                                                                                                                    | `"That code didn't work. Try again."`                                                           | Shown when `onVerify` throws something other than an Error                                                                                                                     |
| `onClose`           | `() => void`                                                                                                                         |                                                                                                 |                                                                                                                                                                                |
| `onOpen`            | `() => void`                                                                                                                         |                                                                                                 | Runs when the trigger asks to open it                                                                                                                                          |
| `onVerify`          | `(code: string) => unknown`                                                                                                          | required                                                                                        | Turns two-factor authentication on with the code the app shows. It may be async: the dialog stays open and pending, and if it throws, the code is cleared and the error shown. |
| `opened`            | `boolean`                                                                                                                            |                                                                                                 | Opens it from the app's own state, such as a menu item                                                                                                                         |
| `qrCodeLabel`       | `string`                                                                                                                             | `"QR code for your authenticator app"`                                                          | Names the QR code for screen readers, which would otherwise read the address and its key                                                                                       |
| `scanDescription`   | `React.ReactNode`                                                                                                                    | `"Open your authenticator app, such as 1Password or Google Authenticator, and scan this code."` |                                                                                                                                                                                |
| `scanTitle`         | `React.ReactNode`                                                                                                                    | `"Scan the QR code"`                                                                            |                                                                                                                                                                                |
| `secret`            | `string`                                                                                                                             | required                                                                                        | The key in the address, for apps that can't scan                                                                                                                               |
| `secretLabel`       | `string`                                                                                                                             | `"Can't scan it? Enter this key in the app instead"`                                            | Label of the key, for apps that can't scan                                                                                                                                     |
| `successMessage`    | `React.ReactNode`                                                                                                                    | `"Two-factor authentication is on."`                                                            | A toast once the code is accepted, none when empty                                                                                                                             |
| `title`             | `React.ReactNode`                                                                                                                    | `"Set up two-factor authentication"`                                                            |                                                                                                                                                                                |
| `uri`               | `string`                                                                                                                             | required                                                                                        | The `otpauth://` address the authenticator app scans                                                                                                                           |
| `verifyDescription` | `(length: number, formattedLength: string) => ReactNode`                                                                             | `` (length, formattedLength) => `Type the ${formattedLength}-digit code the app shows.` ``      |                                                                                                                                                                                |
| `verifyLabel`       | `string`                                                                                                                             | `"Verify"`                                                                                      |                                                                                                                                                                                |
| `verifyTitle`       | `React.ReactNode`                                                                                                                    | `"Enter the code"`                                                                              |                                                                                                                                                                                |

<!-- props:end -->

## Styles API

| Selector          | Element                                   |
| ----------------- | ----------------------------------------- |
| `body`            | The steps                                 |
| `step`            | Each step: scanning, then typing the code |
| `stepTitle`       | A step's title                            |
| `stepDescription` | The text under a step's title             |
| `qrCode`          | The white frame around the QR code        |
| `pin`             | The code's inputs                         |
| `error`           | The error of a code that didn't work      |
| `actions`         | The buttons at the bottom                 |
