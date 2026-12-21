# CreateApiKey

<!-- description: A dialog that names a new API key and picks its access, then shows its secret once -->

```tsx
import { CreateApiKey } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from CreateApiKey.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                    | Type                                                                                                                                 | Default                                                 | Description                                                                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `cancelLabel`           | `string`                                                                                                                             | `"Cancel"`                                              |                                                                                                                                                  |
| `children`              | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined` |                                                         | The trigger, usually a button, which opens the dialog on click. Without one, and without `opened`, a button labelled with the title opens it.    |
| `closeLabel`            | `string`                                                                                                                             | `"Close"`                                               | Accessible name of the close button                                                                                                              |
| `createdTitle`          | `React.ReactNode`                                                                                                                    | `"Copy your new key"`                                   | Title once the key exists                                                                                                                        |
| `createLabel`           | `string`                                                                                                                             | `"Create key"`                                          |                                                                                                                                                  |
| `disabledReason`        | `React.ReactNode`                                                                                                                    |                                                         | Disables the trigger and shows why                                                                                                               |
| `doneLabel`             | `string`                                                                                                                             | `"Done"`                                                |                                                                                                                                                  |
| `errorMessage`          | `React.ReactNode`                                                                                                                    | `"That didn't work. Try again."`                        | Shown when `onCreate` throws something other than an Error                                                                                       |
| `existingNames`         | `string[]`                                                                                                                           |                                                         | Names already taken, which a new key can't reuse                                                                                                 |
| `nameDescription`       | `React.ReactNode`                                                                                                                    | `"So you can tell keys apart"`                          |                                                                                                                                                  |
| `nameLabel`             | `string`                                                                                                                             | `"Name"`                                                |                                                                                                                                                  |
| `nameRequiredMessage`   | `React.ReactNode`                                                                                                                    | `"Give the key a name."`                                |                                                                                                                                                  |
| `nameTakenMessage`      | `(name: string) => ReactNode`                                                                                                        | `` (name) => `There's already a key called ${name}.` `` |                                                                                                                                                  |
| `onClose`               | `() => void`                                                                                                                         |                                                         |                                                                                                                                                  |
| `onCreate`              | `(draft: { name: string; scopes: ApiScopesValue; }) => { secret: string; } \| Promise<{ secret: string; }>`                          | required                                                | Creates the key and returns its secret, which the dialog shows once. It may be async: the dialog stays pending and shows the error if it throws. |
| `onOpen`                | `() => void`                                                                                                                         |                                                         | Runs when the trigger asks to open it                                                                                                            |
| `opened`                | `boolean`                                                                                                                            |                                                         | Opens it from the app's own state, such as a menu item                                                                                           |
| `scopes`                | `ApiScope[]`                                                                                                                         | required                                                | What a key can be given access to                                                                                                                |
| `scopesLabel`           | `string`                                                                                                                             | `"Access"`                                              |                                                                                                                                                  |
| `scopesPickerProps`     | `Omit<Partial<ApiScopesPickerProps>, "defaultValue" \| "onChange" \| "scopes" \| "value" \| "readOnly">`                             |                                                         | Props of the `ApiScopesPicker`, such as its labels                                                                                               |
| `scopesRequiredMessage` | `React.ReactNode`                                                                                                                    | `"Choose what the key can access."`                     |                                                                                                                                                  |
| `secretLabel`           | `string`                                                                                                                             | `"Secret key"`                                          |                                                                                                                                                  |
| `secretWarning`         | `React.ReactNode`                                                                                                                    | `"Copy it now. You won't see it again."`                |                                                                                                                                                  |
| `title`                 | `React.ReactNode`                                                                                                                    | `"Create an API key"`                                   |                                                                                                                                                  |

<!-- props:end -->

## Styles API

| Selector  | Element                                              |
| --------- | ---------------------------------------------------- |
| `body`    | The modal's content, before and after the key exists |
| `error`   | The error, when `onCreate` throws                    |
| `warning` | The warning beside the secret                        |
| `actions` | The buttons at the bottom                            |
