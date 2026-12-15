# DomainVerification

<!-- description: The email domains a workspace owns, each proved through a DNS record, which single sign-on and automatic joining rely on, to add, verify or remove them -->

```tsx
import { DomainVerification } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from DomainVerification.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                   | Type                                   | Default                                                                                                       | Description                                                                                                                                                                                               |
| ---------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `addLabel`             | `string`                               | `"Add domain"`                                                                                                |                                                                                                                                                                                                           |
| `domainInvalidMessage` | `React.ReactNode`                      | `"Enter a domain name like example.com"`                                                                      |                                                                                                                                                                                                           |
| `domainLabel`          | `string`                               | `"Domain"`                                                                                                    |                                                                                                                                                                                                           |
| `domainPlaceholder`    | `string`                               | `"example.com"`                                                                                               |                                                                                                                                                                                                           |
| `domains`              | `WorkspaceDomain[]`                    | required                                                                                                      |                                                                                                                                                                                                           |
| `emptyLabel`           | `React.ReactNode`                      | `"No domains yet"`                                                                                            | Shown while there's no domain                                                                                                                                                                             |
| `errorMessage`         | `React.ReactNode`                      | `"That didn't work. Try again."`                                                                              | Shown when a handler throws something other than an Error                                                                                                                                                 |
| `onAdd`                | `(domain: string) => unknown`          |                                                                                                               | Adds a field that adds a domain. It may be async: the field stays pending and shows the error if it throws.                                                                                               |
| `onRemove`             | `(domain: WorkspaceDomain) => unknown` |                                                                                                               | Adds a button that removes each domain, which asks first and may be async                                                                                                                                 |
| `onVerify`             | `(domain: WorkspaceDomain) => unknown` |                                                                                                               | Adds a button that checks the DNS record of each domain that isn't verified. It may be async: the button stays pending and the row shows the error if it throws, such as when the record isn't found yet. |
| `recordDescription`    | `React.ReactNode`                      | `"Add this record at your DNS provider, then verify the domain. The record can take a few hours to show up."` | Above the DNS record                                                                                                                                                                                      |
| `recordNameLabel`      | `string`                               | `"Name"`                                                                                                      |                                                                                                                                                                                                           |
| `recordTypeLabel`      | `string`                               | `"Type"`                                                                                                      |                                                                                                                                                                                                           |
| `recordValueLabel`     | `string`                               | `"Value"`                                                                                                     |                                                                                                                                                                                                           |
| `removeConsequence`    | `React.ReactNode`                      | `"Single sign-on and automatic joining stop applying to its email addresses."`                                |                                                                                                                                                                                                           |
| `removeLabel`          | `(domain: string) => string`           | `` (domain) => `Remove ${domain}` ``                                                                          | Names the button and its confirmation                                                                                                                                                                     |
| `statusLabels`         | `Record<DomainStatus, string>`         | `{ pending: "Pending", verified: "Verified", failed: "Failed" }`                                              | Shown in the status badges, by status                                                                                                                                                                     |
| `statusNamespace`      | `string`                               | `"domain"`                                                                                                    | Colours come from `BlocksProvider`'s `statuses` under this name                                                                                                                                           |
| `verifiedLabel`        | `(date: string) => string`             | `` (date) => `Verified on ${date}` ``                                                                         |                                                                                                                                                                                                           |
| `verifyDomainLabel`    | `(domain: string) => string`           | `` (domain) => `Verify ${domain}` ``                                                                          | Names a domain's Verify button to screen readers                                                                                                                                                          |
| `verifyLabel`          | `string`                               | `"Verify"`                                                                                                    |                                                                                                                                                                                                           |
| `withBorder`           | `boolean`                              | `true`                                                                                                        | Frames the list                                                                                                                                                                                           |

<!-- props:end -->

## Styles API

| Selector       | Element                                                       |
| -------------- | ------------------------------------------------------------- |
| `root`         | The wrapper                                                   |
| `list`         | The frame around the domains                                  |
| `row`          | Each domain                                                   |
| `empty`        | The message shown while there's no domain                     |
| `verification` | The DNS record and the Verify button of a domain not verified |
| `error`        | The error of a verification that didn't work                  |
| `form`         | The field and the button that add a domain                    |
