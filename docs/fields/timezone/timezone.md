# Time zone

<!-- description: IANA time zones, picked from a list with their current offsets -->

A `timezone` field holds an IANA time zone, such as `Europe/Paris`.

```tsx
const fields = [{ name: "timeZone", label: "Time zone", type: "timezone", filterable: true }];
```

## Display

Its id, with spaces for underscores, such as America/New York.

<!-- demo:display -->

## Filter

Filter on a time zone field: is or is not any of the picked zones.

```tsx
import { TimezoneFilter } from "mantine-blocks";
```

<!-- demo:TimezoneFilter/usage -->

## Input

Searchable list of time zones, with each one's current UTC offset.

```tsx
import { TimezoneSelect } from "mantine-blocks";
```

<!-- demo:TimezoneSelect/usage -->

### With @mantine/form

<!-- demo:TimezoneSelect/withForm -->

## Props

### TimezoneFilter

<!-- props:TimezoneFilter:start -->

<!-- Generated from TimezoneFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                           | Default                                                                                  | Description                                                            |
| ------------------- | ------------------------------ | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `clearLabel`        | `string`                       | `"Clear"`                                                                                | Accessible name of the clear button                                    |
| `field`             | `string`                       | required                                                                                 | The record field it filters, such as "status" or "customer.region"     |
| `label`             | `string`                       | required                                                                                 |                                                                        |
| `locale`            | `string`                       |                                                                                          | Sorts the time zones in this language. Replaces the provider's locale. |
| `nothingFoundLabel` | `string`                       | `"No option matches"`                                                                    | Shown when the search matches no option                                |
| `operatorLabel`     | `string`                       | `"Condition"`                                                                            | Accessible name of the operator menu                                   |
| `operatorLabels`    | `Record<EnumOperator, string>` | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }` |                                                                        |
| `operators`         | `EnumOperator[]`               | `["isAnyOf", "isNoneOf"]`                                                                |                                                                        |
| `placeholder`       | `string`                       |                                                                                          |                                                                        |
| `searchPlaceholder` | `string`                       | `"Search"`                                                                               | Placeholder and accessible name of the search over more than 7 options |

<!-- props:TimezoneFilter:end -->

### TimezoneSelect

<!-- props:TimezoneSelect:start -->

<!-- Generated from TimezoneSelect.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop          | Type       | Default            | Description                                                                   |
| ------------- | ---------- | ------------------ | ----------------------------------------------------------------------------- |
| `allLabel`    | `string`   | `"All time zones"` | Heading of the other time zones when some are pinned                          |
| `locale`      | `string`   |                    | Names and sorts the options in this language. Replaces the provider's locale. |
| `pinned`      | `string[]` |                    | Codes listed first, under their own heading                                   |
| `pinnedLabel` | `string`   | `"Pinned"`         | Heading of the pinned codes                                                   |

<!-- props:TimezoneSelect:end -->
