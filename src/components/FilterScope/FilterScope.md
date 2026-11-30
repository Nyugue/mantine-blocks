# FilterScope

<!-- description: Holds the search and conditions that filters edit and blocks read with useFilters, in React state or in the URL -->

```tsx
import { FilterScope, useFilters } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## In the URL

`useUrlFilterState` from `mantine-blocks/nuqs` keeps the state in the URL under the key you give it. It needs [nuqs with the adapter for your router](https://nuqs.dev/docs/adapters).

```tsx
import { FilterScope } from "mantine-blocks";
import { useUrlFilterState } from "mantine-blocks/nuqs";

function Issues() {
	const urlState = useUrlFilterState("issues");

	return (
		<FilterScope fields={fields} {...urlState}>
			{/* Filters and results */}
		</FilterScope>
	);
}
```

## Props

<!-- props:start -->

<!-- Generated from FilterScope.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                           | Default  | Description                                                                                      |
| -------------- | ------------------------------ | -------- | ------------------------------------------------------------------------------------------------ |
| `defaultValue` | `FilterState`                  |          |                                                                                                  |
| `fields`       | `FieldDefinition[]`            | required | The fields its filters can target                                                                |
| `onChange`     | `(state: FilterState) => void` |          |                                                                                                  |
| `value`        | `FilterState`                  |          | Controlled state, such as `useUrlFilterState()` from `mantine-blocks/nuqs` to keep it in the URL |

<!-- props:end -->
