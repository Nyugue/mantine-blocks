# Date

<!-- description: Days and instants: shown in the user's locale, filtered by ranges that can stay relative, picked in forms -->

A `date` field holds a day, such as `2026-12-05`, and a `datetime` field an instant.

```tsx
const fields = [
	{ name: "dueOn", label: "Due", type: "date", filterable: true },
	{ name: "createdAt", label: "Created", type: "datetime", filterable: true },
];
```

## Display

Tables show a `date` with `DateText`, and a `datetime` with its time.

### DateText

A date, a time or both, in the user's locale and time zone.

```tsx
import { DateText } from "mantine-blocks";
```

<!-- demo:DateText/usage -->

### RelativeTime

A time as "3 hours ago", with the full date in a tooltip.

```tsx
import { RelativeTime } from "mantine-blocks";
```

<!-- demo:RelativeTime/usage -->

## Filter

Filter on a date range that can stay relative, such as the last 30 days.

```tsx
import { DateFilter } from "mantine-blocks";
```

<!-- demo:DateFilter/usage -->

## Input

Mantine's `DateInput` for a `date`, and `DateTimePicker` for a `datetime`.

<!-- demo:input -->

`DateRangeInput` and `DateRangePicker` pick a range, as `DateFilter` does, for a form of your own.

### DateRangeInput

Field that shows a date range and opens DateRangePicker to change it.

```tsx
import { DateRangeInput } from "mantine-blocks";
```

<!-- demo:DateRangeInput/usage -->

#### With @mantine/form

<!-- demo:DateRangeInput/withForm -->

### DateRangePicker

Presets, two date fields and a calendar to pick a range, which can stay relative to today.

```tsx
import { DateRangePicker } from "mantine-blocks";
```

<!-- demo:DateRangePicker/usage -->

#### With @mantine/form

<!-- demo:DateRangePicker/withForm -->

## Props

### DateText

<!-- props:DateText:start -->

<!-- Generated from DateText.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop       | Type                             | Default  | Description                       |
| ---------- | -------------------------------- | -------- | --------------------------------- |
| `format`   | `"time" \| "date" \| "datetime"` | `"date"` |                                   |
| `locale`   | `string`                         |          | Replaces the provider's locale    |
| `timeZone` | `string`                         |          | Replaces the provider's time zone |
| `value`    | `DateLike \| null`               | required |                                   |

<!-- props:DateText:end -->

### RelativeTime

<!-- props:RelativeTime:start -->

<!-- Generated from RelativeTime.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                      | Default  | Description                                                                     |
| ------------------- | ------------------------- | -------- | ------------------------------------------------------------------------------- |
| `absoluteAfterDays` | `number`                  | `7`      | Dates further away show as a date                                               |
| `capitalize`        | `boolean`                 |          | "Yesterday" instead of "yesterday", to start a sentence                         |
| `locale`            | `string`                  |          | Replaces the provider's locale                                                  |
| `timeZone`          | `string`                  |          | Replaces the provider's time zone                                               |
| `unitDisplay`       | `RelativeTimeFormatStyle` | `"long"` | How its units read, as Intl writes them: "5 hours ago", "5 hr. ago" or "5h ago" |
| `value`             | `DateLike \| null`        | required |                                                                                 |

<!-- props:RelativeTime:end -->

### DateFilter

<!-- props:DateFilter:start -->

<!-- Generated from DateFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop          | Type                       | Default                                                                          | Description                                                        |
| ------------- | -------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `clearLabel`  | `string`                   | `"Clear"`                                                                        | Accessible name of the clear button                                |
| `field`       | `string`                   | required                                                                         | The record field it filters, such as "status" or "customer.region" |
| `label`       | `string`                   | required                                                                         |                                                                    |
| `placeholder` | `string`                   | `"Any date"`                                                                     | In the empty field                                                 |
| `presets`     | `DateRangePreset[]`        | `Today, Yesterday, Last 7 days, Last 30 days, This month, Last month, This year` |                                                                    |
| `sinceLabel`  | `(date: string) => string` | `` (date) => `since ${date}` ``                                                  | A range with only a start, a function of its formatted date        |
| `untilLabel`  | `(date: string) => string` | `` (date) => `until ${date}` ``                                                  | A range with only an end, a function of its formatted date         |

<!-- props:DateFilter:end -->

### DateRangeInput

<!-- props:DateRangeInput:start -->

<!-- Generated from DateRangeInput.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                                                       | Default                                                                          | Description                                                                                         |
| -------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `clearable`    | `boolean`                                                  |                                                                                  | Adds a button that clears the range                                                                 |
| `clearLabel`   | `string`                                                   | `"Clear"`                                                                        | Accessible name of the clear button                                                                 |
| `defaultValue` | `DateRange \| null`                                        |                                                                                  |                                                                                                     |
| `fromLabel`    | `string`                                                   | `"From"`                                                                         |                                                                                                     |
| `onChange`     | `(value: DateRange \| null) => void`                       |                                                                                  |                                                                                                     |
| `placeholder`  | `string`                                                   |                                                                                  |                                                                                                     |
| `popoverProps` | `Omit<PopoverProps, "onChange" \| "children" \| "opened">` |                                                                                  |                                                                                                     |
| `presets`      | `DateRangePreset[]`                                        | `Today, Yesterday, Last 7 days, Last 30 days, This month, Last month, This year` |                                                                                                     |
| `sinceLabel`   | `(date: string) => string`                                 | `` (date) => `since ${date}` ``                                                  | A range with only a start, a function of its formatted date                                         |
| `toLabel`      | `string`                                                   | `"To"`                                                                           |                                                                                                     |
| `untilLabel`   | `(date: string) => string`                                 | `` (date) => `until ${date}` ``                                                  | A range with only an end, a function of its formatted date                                          |
| `value`        | `DateRange \| null`                                        |                                                                                  | Fixed dates, or a period such as the last 30 days that stays relative to today. `null` is any date. |

<!-- props:DateRangeInput:end -->

### DateRangePicker

<!-- props:DateRangePicker:start -->

<!-- Generated from DateRangePicker.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                                 | Default                                                                          | Description                                                                                         |
| -------------- | ------------------------------------ | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `defaultValue` | `DateRange \| null`                  |                                                                                  |                                                                                                     |
| `description`  | `React.ReactNode`                    |                                                                                  |                                                                                                     |
| `error`        | `React.ReactNode`                    |                                                                                  |                                                                                                     |
| `fromLabel`    | `string`                             | `"From"`                                                                         |                                                                                                     |
| `label`        | `React.ReactNode`                    |                                                                                  |                                                                                                     |
| `onChange`     | `(value: DateRange \| null) => void` |                                                                                  |                                                                                                     |
| `presets`      | `DateRangePreset[]`                  | `Today, Yesterday, Last 7 days, Last 30 days, This month, Last month, This year` |                                                                                                     |
| `toLabel`      | `string`                             | `"To"`                                                                           |                                                                                                     |
| `value`        | `DateRange \| null`                  |                                                                                  | Fixed dates, or a period such as the last 30 days that stays relative to today. `null` is any date. |

<!-- props:DateRangePicker:end -->

## Styles API

### DateRangePicker

| Selector   | Element                                        |
| ---------- | ---------------------------------------------- |
| `root`     | The wrapper with the label                     |
| `body`     | The presets beside the inputs and the calendar |
| `presets`  | The presets                                    |
| `preset`   | Each preset                                    |
| `content`  | The inputs and the calendar                    |
| `row`      | The start and end inputs                       |
| `calendar` | The calendar                                   |

### DateFilter

The filters' selectors, listed in [Fields](fields#styles-api).
