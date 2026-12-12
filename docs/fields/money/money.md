# Money

<!-- description: Amounts in minor units: formatted, compared by a filter, typed in a form -->

A `money` field holds an amount in the currency's minor unit, such as cents, in the field's `currency` or else the provider's.

```tsx
const fields = [{ name: "total", label: "Total", type: "money", currency: "EUR", filterable: true }];
```

## MoneyText

An amount in minor units, formatted in its currency.

```tsx
import { MoneyText } from "mantine-blocks";
```

<!-- demo:MoneyText/usage -->

## MoneyFilter

Filter on an amount in minor units, entered with MoneyInput.

```tsx
import { MoneyFilter } from "mantine-blocks";
```

<!-- demo:MoneyFilter/usage -->

## MoneyInput

Amount field in minor units, formatted for the currency and locale, with an optional currency menu.

```tsx
import { MoneyInput } from "mantine-blocks";
```

<!-- demo:MoneyInput/usage -->

### With @mantine/form

<!-- demo:MoneyInput/withForm -->

## Props

### MoneyText

<!-- props:MoneyText:start -->

<!-- Generated from MoneyText.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop         | Type             | Default  | Description                                      |
| ------------ | ---------------- | -------- | ------------------------------------------------ |
| `compact`    | `boolean`        |          |                                                  |
| `currency`   | `string`         |          | ISO 4217 code. Replaces the provider's currency. |
| `decimals`   | `number`         |          | Fixed number of fraction digits                  |
| `locale`     | `string`         |          | Replaces the provider's locale                   |
| `value`      | `number \| null` | required | In the currency's minor unit, cents for USD      |
| `wholeUnits` | `boolean`        |          |                                                  |

<!-- props:MoneyText:end -->

### MoneyFilter

<!-- props:MoneyFilter:start -->

<!-- Generated from MoneyFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                             | Default                                                                                                       | Description                                                                                        |
| ---------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `clearLabel`     | `string`                         | `"Clear"`                                                                                                     | Accessible name of the clear button                                                                |
| `currency`       | `string`                         |                                                                                                               | ISO 4217 code of the amounts, in minor units as in `MoneyInput`. Replaces the provider's currency. |
| `field`          | `string`                         | required                                                                                                      | The record field it filters, such as "status" or "customer.region"                                 |
| `label`          | `string`                         | required                                                                                                      |                                                                                                    |
| `maxLabel`       | `string`                         | `"Max"`                                                                                                       | Placeholder of a range's second field, and part of its accessible name                             |
| `minLabel`       | `string`                         | `"Min"`                                                                                                       | Placeholder of a range's first field, and part of its accessible name                              |
| `operatorLabel`  | `string`                         | `"Condition"`                                                                                                 | Accessible name of the operator menu                                                               |
| `operatorLabels` | `Record<NumberOperator, string>` | `{ is: "=", greaterThan: ">", lessThan: "<", between: "↔", isEmpty: "is empty", isNotEmpty: "is not empty" }` |                                                                                                    |
| `operators`      | `NumberOperator[]`               | `["is", "greaterThan", "lessThan", "between"]`                                                                |                                                                                                    |

<!-- props:MoneyFilter:end -->

### MoneyInput

<!-- props:MoneyInput:start -->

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

<!-- props:MoneyInput:end -->
