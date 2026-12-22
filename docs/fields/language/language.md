# Language

<!-- description: Languages by ISO code: named in the user's language, picked from a list -->

A `language` field holds an ISO 639-1 code, such as `fr`.

```tsx
const fields = [{ name: "language", label: "Language", type: "language", filterable: true }];
```

## Display

Its name in the provider's locale.

<!-- demo:display -->

## Filter

Filter on a language field: is or is not any of the picked languages.

```tsx
import { LanguageFilter } from "mantine-blocks";
```

<!-- demo:LanguageFilter/usage -->

## Input

Searchable list of languages, named in the user's language.

```tsx
import { LanguageSelect } from "mantine-blocks";
```

<!-- demo:LanguageSelect/usage -->

### With @mantine/form

<!-- demo:LanguageSelect/withForm -->

## Props

### LanguageFilter

<!-- props:LanguageFilter:start -->

<!-- Generated from LanguageFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                           | Default                                                                                  | Description                                                                     |
| ------------------- | ------------------------------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `clearLabel`        | `string`                       | `"Clear"`                                                                                | Accessible name of the clear button                                             |
| `field`             | `string`                       | required                                                                                 | The record field it filters, such as "status" or "customer.region"              |
| `label`             | `string`                       | required                                                                                 |                                                                                 |
| `locale`            | `string`                       |                                                                                          | Names and sorts the languages in this language. Replaces the provider's locale. |
| `nothingFoundLabel` | `string`                       | `"No option matches"`                                                                    | Shown when the search matches no option                                         |
| `operatorLabel`     | `string`                       | `"Condition"`                                                                            | Accessible name of the operator menu                                            |
| `operatorLabels`    | `Record<EnumOperator, string>` | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }` |                                                                                 |
| `operators`         | `EnumOperator[]`               | `["isAnyOf", "isNoneOf"]`                                                                |                                                                                 |
| `placeholder`       | `string`                       |                                                                                          |                                                                                 |
| `searchPlaceholder` | `string`                       | `"Search"`                                                                               | Placeholder and accessible name of the search over more than 7 options          |

<!-- props:LanguageFilter:end -->

### LanguageSelect

<!-- props:LanguageSelect:start -->

<!-- Generated from LanguageSelect.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop          | Type       | Default           | Description                                                                   |
| ------------- | ---------- | ----------------- | ----------------------------------------------------------------------------- |
| `allLabel`    | `string`   | `"All languages"` | Heading of the other languages when some are pinned                           |
| `locale`      | `string`   |                   | Names and sorts the options in this language. Replaces the provider's locale. |
| `pinned`      | `string[]` |                   | Codes listed first, under their own heading                                   |
| `pinnedLabel` | `string`   | `"Pinned"`        | Heading of the pinned codes                                                   |

<!-- props:LanguageSelect:end -->
