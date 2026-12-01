# Mantine blocks

Ready-made [Mantine](https://mantine.dev) components for internal apps and admin panels.

Mantine gives you solid primitives, and [Mantine UI](https://ui.mantine.dev) shows what you can build with them. mantine-blocks goes the same way with off-the-shelf components that follow your theme.

Unofficial project, not affiliated with Mantine.

## Components

See [docs](https://nyugue.github.io/mantine-blocks/) for a full list of components.

## Quickstart

**From npm**, like any Mantine package:

```sh
pnpm add mantine-blocks @mantine/core @mantine/hooks
```

```ts
import "@mantine/core/styles.layer.css";
import "mantine-blocks/styles.layer.css";
```

Import the blocks stylesheet after Mantine's: its CSS layer then sits above Mantine's, so blocks can build on core styles.

Wrap your app in `BlocksProvider`. It renders `MantineProvider` and passes on its props, except `theme` and `cssVariablesResolver`: it builds the theme from `defaultTheme`, and takes a Mantine theme as `override`. The docs cover [moving an existing Mantine app](https://nyugue.github.io/mantine-blocks/#existing-mantine-project) and [theming](https://nyugue.github.io/mantine-blocks/#theming).

```tsx
import { BlocksProvider } from "mantine-blocks";

function App() {
	return <BlocksProvider>{/* Your app */}</BlocksProvider>;
}
```

Tables (`useFieldColumns`, `ColumnsMenu`, `SavedViewsMenu`, `ExportDialog`) live in `mantine-blocks/datatable` and need [mantine-datatable](https://icflorescu.github.io/mantine-datatable/getting-started/). Filters and lists kept in the URL (`useUrlFilterState`, `useUrlViewState`) live in `mantine-blocks/nuqs` and need [nuqs with the adapter for your router](https://nuqs.dev/docs/adapters). The rest of the library doesn't.

## License

[MIT](LICENSE)
