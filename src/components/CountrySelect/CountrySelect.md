# CountrySelect

<!-- description: Searchable list of countries, named in the user's language, with optional flags -->

```tsx
import { CountrySelect } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## With @mantine/form

<!-- demo:withForm -->

## Props

<!-- props:start -->

<!-- Generated from CountrySelect.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop          | Type                                                  | Default           | Description                                                                                                                            |
| ------------- | ----------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `allLabel`    | `string`                                              | `"All countries"` | Heading of the other countries when some are pinned                                                                                    |
| `locale`      | `string`                                              |                   | Names and sorts the options in this language. Replaces the provider's locale.                                                          |
| `pinned`      | `string[]`                                            |                   | Codes listed first, under their own heading                                                                                            |
| `pinnedLabel` | `string`                                              | `"Pinned"`        | Heading of the pinned codes                                                                                                            |
| `withFlags`   | `boolean \| ((country: { iso2: string; }) => string)` |                   | Draws flags: `true` for emoji, which Windows shows as two letters, or a function returning each flag's image URL. `iso2` is lowercase. |

<!-- props:end -->
