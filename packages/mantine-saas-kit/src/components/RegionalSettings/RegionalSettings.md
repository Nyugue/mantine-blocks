# RegionalSettings

<!-- description: A user's language, time zone, date format and clock, which the provider's format settings take at once so dates and numbers across the app follow, or which the app keeps itself -->

```tsx
import { RegionalSettings } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from RegionalSettings.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                                              | Default                              | Description                                                                                                                                                                                                                            |
| ----------------- | ------------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dateFormatLabel` | `string`                                          | `"Date format"`                      | Above the formats, each shown as today's date                                                                                                                                                                                          |
| `errorMessage`    | `React.ReactNode`                                 | `"That didn't work. Try again."`     | Shown when `onChange` throws something other than an Error                                                                                                                                                                             |
| `hourCycleLabel`  | `string`                                          | `"Clock"`                            |                                                                                                                                                                                                                                        |
| `hourCycleLabels` | `Record<"h12" \| "h23", string>`                  | `{ h12: "12-hour", h23: "24-hour" }` |                                                                                                                                                                                                                                        |
| `localeLabel`     | `string`                                          | `"Language"`                         |                                                                                                                                                                                                                                        |
| `locales`         | `(string \| { value: string; label: string; })[]` |                                      | The languages the app is translated into, which adds a field to pick one: a code such as `"fr-FR"`, named in its own language, or `{ value, label }` to name it yourself. Without it, dates and numbers follow the browser's language. |
| `onChange`        | `(value: RegionalSettingsValue) => unknown`       |                                      | Gets the settings after each change, before the provider applies them, such as to keep them on your server. It may be async: the field stays pending, then shows the error and goes back if it throws.                                 |
| `timeZoneLabel`   | `string`                                          | `"Time zone"`                        |                                                                                                                                                                                                                                        |
| `value`           | `RegionalSettingsValue`                           |                                      | Settings to show in place of the provider's format settings, which it then leaves alone, such as a workspace's defaults                                                                                                                |

<!-- props:end -->

## Styles API

| Selector     | Element                                    |
| ------------ | ------------------------------------------ |
| `root`       | The wrapper                                |
| `locale`     | The language field                         |
| `timeZone`   | The time zone field                        |
| `dateFormat` | The date format field, with today's date   |
| `hourCycle`  | The choice between a 12- and 24-hour clock |
