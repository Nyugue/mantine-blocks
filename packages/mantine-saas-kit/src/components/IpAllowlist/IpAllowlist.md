# IpAllowlist

<!-- description: The IP addresses and ranges a workspace accepts sign-ins and API calls from, to add or remove them and enforce the list, which stays locked until it lets the current user in -->

```tsx
import { IpAllowlist } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from IpAllowlist.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                    | Type                                   | Default                                                                        | Description                                                                                                                                                             |
| ----------------------- | -------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `addCurrentLabel`       | `string`                               | `"Add it"`                                                                     | Adds the current IP address                                                                                                                                             |
| `addLabel`              | `string`                               | `"Add"`                                                                        |                                                                                                                                                                         |
| `addressInvalidMessage` | `React.ReactNode`                      | `"Enter an IP address like 203.0.113.42, or a range like 203.0.113.0/24"`      |                                                                                                                                                                         |
| `addressLabel`          | `string`                               | `"IP address or range"`                                                        |                                                                                                                                                                         |
| `addressPlaceholder`    | `string`                               | `"203.0.113.0/24"`                                                             |                                                                                                                                                                         |
| `currentIp`             | `string`                               |                                                                                | The address the user is connected from. While no entry covers it, a hint offers to add it and the list can't be enforced.                                               |
| `currentIpLabel`        | `(ip: string) => ReactNode`            | `` (ip) => `Your current IP address, ${ip}, isn't on the list.` ``             |                                                                                                                                                                         |
| `emptyLabel`            | `React.ReactNode`                      | `"No IP addresses yet"`                                                        | Shown while there's no entry                                                                                                                                            |
| `enforced`              | `boolean`                              |                                                                                | Sign-ins and API calls from addresses outside the list are refused                                                                                                      |
| `enforcedDescription`   | `React.ReactNode`                      | `"Sign-ins and API calls from any other IP address are refused."`              |                                                                                                                                                                         |
| `enforcedLabel`         | `string`                               | `"Restrict access to these addresses"`                                         |                                                                                                                                                                         |
| `entries`               | `IpAllowlistEntry[]`                   | required                                                                       |                                                                                                                                                                         |
| `errorMessage`          | `React.ReactNode`                      | `"That didn't work. Try again."`                                               | Shown when a handler throws something other than an Error                                                                                                               |
| `labelLabel`            | `string`                               | `"Label"`                                                                      | Names the field of the entry's label                                                                                                                                    |
| `labelPlaceholder`      | `string`                               | `"Paris office"`                                                               |                                                                                                                                                                         |
| `lockoutReason`         | `React.ReactNode`                      | `"Add your current IP address first, or you'd lock yourself out"`              | Why the list can't be enforced while no entry covers the current IP address                                                                                             |
| `nothingFoundLabel`     | `React.ReactNode`                      | `"No address matches"`                                                         |                                                                                                                                                                         |
| `onAdd`                 | `(entry: IpAllowlistEntry) => unknown` |                                                                                | Adds a form that adds an address or a range, and a button that adds the current IP address. It may be async: the button stays pending and shows the error if it throws. |
| `onEnforcedChange`      | `(enforced: boolean) => unknown`       |                                                                                | Adds a switch that enforces the list. It may be async: the switch stays pending, then shows the error and switches back if it throws.                                   |
| `onRemove`              | `(entry: IpAllowlistEntry) => unknown` |                                                                                | Adds a button that removes each entry, which asks first and may be async                                                                                                |
| `removeConsequence`     | `React.ReactNode`                      | `"Sign-ins and API calls from it are refused while access is restricted."`     |                                                                                                                                                                         |
| `removeLabel`           | `(value: string) => string`            | `` (value) => `Remove ${value}` ``                                             | Names the button and its confirmation                                                                                                                                   |
| `removeLockoutReason`   | `React.ReactNode`                      | `"This is the only entry that lets you in, so removing it would lock you out"` | Why the only entry that lets the user in can't be removed while the list is enforced                                                                                    |
| `searchable`            | `boolean`                              | `true from 8 entries`                                                          | Adds a search box over the list                                                                                                                                         |
| `searchPlaceholder`     | `string`                               | `"Search addresses"`                                                           |                                                                                                                                                                         |
| `withBorder`            | `boolean`                              | `` true, false inside a `Panel` ``                                             | Frames the list                                                                                                                                                         |

<!-- props:end -->

## Styles API

| Selector    | Element                                                      |
| ----------- | ------------------------------------------------------------ |
| `root`      | The wrapper                                                  |
| `enforced`  | The row of the switch that enforces the list                 |
| `error`     | The error of the switch, or of adding the current IP address |
| `currentIp` | The hint that the current IP address isn't on the list       |
| `list`      | The frame around the entries                                 |
| `row`       | Each entry                                                   |
| `empty`     | The message shown while there's no entry                     |
| `form`      | The fields and the button that add an entry                  |
