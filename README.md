# Mantine blocks

Ready-made [Mantine](https://mantine.dev) components to quickly bootstrap your next internal app or admin panel.

Mantine gives you solid primitives, and [Mantine UI](https://ui.mantine.dev) shows what you can build with them. mantine-blocks tries to go in the same direction by providing off the shelves themable components.

Unofficial project, not affiliated with Mantine.

## Catalogue

Planned blocks, grouped by where they appear. Variants with a different layout are separate blocks.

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

Filters kept in the URL (`useUrlFilterState`) live in `mantine-blocks/nuqs` and need [nuqs with the adapter for your router](https://nuqs.dev/docs/adapters). The rest of the library doesn't.

Chart blocks (`KpiCard`, `ChartCard`) live in `mantine-blocks/charts` and need [`@mantine/charts`](https://mantine.dev/charts/getting-started/). The rest of the library doesn't, so apps without charts can never install it.

## License

[MIT](LICENSE)
