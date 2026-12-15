# SsoSetup

<!-- description: Single sign-on for a workspace, through SAML or OpenID Connect: the values to copy into the identity provider, the ones it gives back, a test sign-in, and whether members of the verified domains must use it -->

```tsx
import { SsoSetup } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SsoSetup.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                          | Type                             | Default                                                                                                       | Description                                                                                                                                            |
| ----------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `acsUrlLabel`                 | `string`                         | `"ACS URL"`                                                                                                   |                                                                                                                                                        |
| `clientIdLabel`               | `string`                         | `"Client ID"`                                                                                                 |                                                                                                                                                        |
| `clientSecretLabel`           | `string`                         | `"Client secret"`                                                                                             |                                                                                                                                                        |
| `defaultValues`               | `SsoConfig`                      |                                                                                                               | The saved configuration, which the fields start with                                                                                                   |
| `domains`                     | `string[]`                       | required                                                                                                      | The verified domains, whose members have to sign in through single sign-on once it's required                                                          |
| `enforcedDescription`         | `(domains: string) => ReactNode` | `` (domains) => `Members with an email address at ${domains} must sign in through your identity provider.` `` |                                                                                                                                                        |
| `enforcedLabel`               | `string`                         | `"Require single sign-on"`                                                                                    |                                                                                                                                                        |
| `entityIdLabel`               | `string`                         | `"Entity ID"`                                                                                                 |                                                                                                                                                        |
| `errorMessage`                | `React.ReactNode`                | `"That didn't work. Try again."`                                                                              | Shown when a callback throws something other than an Error                                                                                             |
| `identityProviderDescription` | `React.ReactNode`                | `"Copy these from the app you added in your identity provider."`                                              |                                                                                                                                                        |
| `identityProviderTitle`       | `React.ReactNode`                | `"From your identity provider"`                                                                               |                                                                                                                                                        |
| `issuerLabel`                 | `string`                         | `"Issuer URL"`                                                                                                |                                                                                                                                                        |
| `issuerPlaceholder`           | `string`                         | `"https://login.example.com"`                                                                                 |                                                                                                                                                        |
| `keepSecretDescription`       | `React.ReactNode`                | `"Leave it empty to keep the saved secret."`                                                                  | Under the client secret while a saved one is kept                                                                                                      |
| `metadataLabel`               | `string`                         | `"Metadata"`                                                                                                  | Names the choice between a URL and pasted XML, and the field that follows it                                                                           |
| `metadataUrlLabel`            | `string`                         | `"URL"`                                                                                                       |                                                                                                                                                        |
| `metadataUrlPlaceholder`      | `string`                         | `"https://idp.example.com/metadata.xml"`                                                                      |                                                                                                                                                        |
| `metadataXmlLabel`            | `string`                         | `"XML"`                                                                                                       |                                                                                                                                                        |
| `metadataXmlPlaceholder`      | `string`                         | `"<EntityDescriptor …>"`                                                                                      |                                                                                                                                                        |
| `noDomainReason`              | `React.ReactNode`                | `"Verify a domain first, so single sign-on knows which members to require it for."`                           | Why single sign-on can't be required while there's no verified domain                                                                                  |
| `oidcLabel`                   | `string`                         | `"OpenID Connect"`                                                                                            |                                                                                                                                                        |
| `onSubmit`                    | `(config: SsoConfig) => unknown` | required                                                                                                      | Saves the configuration. It may be async: the button stays pending and the form shows the error if it throws.                                          |
| `onTest`                      | `() => unknown`                  |                                                                                                               | Adds a button that tries signing in with the saved configuration. It may be async: the button stays pending and the form shows the error if it throws. |
| `protocolLabel`               | `string`                         | `"Protocol"`                                                                                                  |                                                                                                                                                        |
| `redirectUriLabel`            | `string`                         | `"Redirect URI"`                                                                                              |                                                                                                                                                        |
| `requiredMessage`             | `React.ReactNode`                | `"Fill in this field"`                                                                                        |                                                                                                                                                        |
| `samlLabel`                   | `string`                         | `"SAML"`                                                                                                      |                                                                                                                                                        |
| `saveLabel`                   | `string`                         | `"Save"`                                                                                                      |                                                                                                                                                        |
| `serviceProvider`             | `SsoServiceProvider`             | required                                                                                                      | The values each protocol needs from the app, which the section for the identity provider shows to copy                                                 |
| `serviceProviderDescription`  | `React.ReactNode`                | `"Add an app for single sign-on in your identity provider, and give it these values."`                        |                                                                                                                                                        |
| `serviceProviderTitle`        | `React.ReactNode`                | `"In your identity provider"`                                                                                 |                                                                                                                                                        |
| `testLabel`                   | `string`                         | `"Test sign-in"`                                                                                              |                                                                                                                                                        |
| `testPassedMessage`           | `React.ReactNode`                | `"Signing in through your identity provider works."`                                                          | Shown once `onTest` succeeds                                                                                                                           |
| `unsavedTestReason`           | `React.ReactNode`                | `"Save your changes to test them"`                                                                            | Disables the test button while the form has changes                                                                                                    |
| `urlInvalidMessage`           | `React.ReactNode`                | `"Enter an https:// address"`                                                                                 |                                                                                                                                                        |

<!-- props:end -->

## Styles API

| Selector             | Element                                                          |
| -------------------- | ---------------------------------------------------------------- |
| `root`               | The form                                                         |
| `protocol`           | The protocol's label and its segmented control                   |
| `section`            | Each section: the values to copy, and the ones from the provider |
| `sectionTitle`       | A section's title                                                |
| `sectionDescription` | A section's description                                          |
| `enforced`           | The switch that requires single sign-on, a `ListRow`             |
| `error`              | The error of a save that didn't work                             |
| `test`               | The outcome of a test sign-in                                    |
| `actions`            | The test and save buttons                                        |
