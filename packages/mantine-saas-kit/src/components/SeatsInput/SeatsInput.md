# SeatsInput

<!-- description: Number field for the seats of a plan, from the seats in use to the plan's most, with the price they add up to -->

```tsx
import { SeatsInput } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SeatsInput.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                                             | Default                                                                                                               | Description                                                                                        |
| -------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `currency`     | `string`                                         | `the provider's currency`                                                                                             | ISO 4217 code of the price                                                                         |
| `defaultValue` | `string \| number`                               |                                                                                                                       |                                                                                                    |
| `interval`     | `string`                                         |                                                                                                                       | What the price covers, such as "month", which `totalLabel` puts in words                           |
| `max`          | `number`                                         |                                                                                                                       | The most seats the plan allows                                                                     |
| `maxLabel`     | `(max: number, formatted: string) => ReactNode`  | `` (max, formatted) => `Your plan allows up to ${formatted} ${max === 1 ? "seat" : "seats"}.` ``                      | Under the field when it's at the plan's most                                                       |
| `onChange`     | `(value: string \| number) => void`              |                                                                                                                       |                                                                                                    |
| `pricePerSeat` | `number`                                         |                                                                                                                       | One seat's price, in the currency's smallest unit, such as cents. Shows the total under the field. |
| `totalLabel`   | `(details: SeatsTotalDetails) => ReactNode`      | `` ({ seats, price, total, interval }) => `${seats} × ${price} = ${total}${interval ? ` / ${interval}` : ""}` ``      |                                                                                                    |
| `used`         | `number`                                         | `1`                                                                                                                   | Seats taken by members, the fewest the field accepts                                               |
| `usedLabel`    | `(used: number, formatted: string) => ReactNode` | `` (used, formatted) => `${formatted} ${used === 1 ? "seat is" : "seats are"} in use. Remove members to go lower.` `` | Under the field when it's at the seats in use                                                      |
| `value`        | `string \| number`                               |                                                                                                                       | A number of seats, or an empty string while the field is cleared, as `NumberInput`'s               |

<!-- props:end -->

## Styles API

It takes `NumberInput`'s Styles API.
