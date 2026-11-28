# MoneyText

<!-- description: An amount in minor units, formatted in its currency -->

```tsx
import { MoneyText } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from MoneyText.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop         | Type             | Default  | Description                                      |
| ------------ | ---------------- | -------- | ------------------------------------------------ |
| `amount`     | `number \| null` | required | In the currency's minor unit, cents for USD      |
| `compact`    | `boolean`        |          |                                                  |
| `currency`   | `string`         |          | ISO 4217 code. Replaces the provider's currency. |
| `decimals`   | `number`         |          | Fixed number of fraction digits                  |
| `locale`     | `string`         |          | Replaces the provider's locale                   |
| `wholeUnits` | `boolean`        |          |                                                  |

<!-- props:end -->
