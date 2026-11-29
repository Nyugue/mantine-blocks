# MoneyInput

<!-- description: Amount field in minor units, formatted for the currency and locale, with an optional currency menu -->

```tsx
import { MoneyInput } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## With @mantine/form

<!-- demo:withForm -->

## Props

<!-- props:start -->

<!-- Generated from MoneyInput.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                              | Default                 | Description                                                                                                               |
| ------------------ | --------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `currencies`       | `string[]`                        | `["EUR", "USD", "GBP"]` | Codes in the currency menu                                                                                                |
| `currency`         | `string`                          |                         | ISO 4217 code. Replaces the provider's currency.                                                                          |
| `currencyLabel`    | `string`                          | `"Currency"`            | Accessible name of the currency menu                                                                                      |
| `defaultValue`     | `number \| null`                  |                         |                                                                                                                           |
| `locale`           | `string`                          |                         | Replaces the provider's locale                                                                                            |
| `onChange`         | `(value: number \| null) => void` |                         |                                                                                                                           |
| `onCurrencyChange` | `(currency: string) => void`      |                         | Adds a currency menu to the field, which calls this. The shown amount stays the same when the number of decimals changes. |
| `value`            | `number \| null`                  |                         | In the currency's minor unit, cents for EUR, as in `MoneyText`                                                            |

<!-- props:end -->
