# RelativeTime

<!-- description: A time as "3 hours ago", with the full date in a tooltip -->

```tsx
import { RelativeTime } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from RelativeTime.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type               | Default  | Description                                             |
| ------------------- | ------------------ | -------- | ------------------------------------------------------- |
| `absoluteAfterDays` | `number`           | `7`      | Dates further away show as a date                       |
| `capitalize`        | `boolean`          |          | "Yesterday" instead of "yesterday", to start a sentence |
| `locale`            | `string`           |          | Replaces the provider's locale                          |
| `timeZone`          | `string`           |          | Replaces the provider's time zone                       |
| `value`             | `DateLike \| null` | required |                                                         |

<!-- props:end -->
