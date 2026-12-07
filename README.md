# Mantine blocks

Ready-made [Mantine](https://mantine.dev) components for internal apps and admin panels.

Mantine gives you solid primitives, mantine-blocks aims to provide off the shelf components and views, already plugged to your data sources through resource definitions.

Unofficial project, not affiliated with Mantine.

## Components

See [docs](https://nyugue.github.io/mantine-blocks/) for a full list of components.

## Quickstart

1. **From npm**, like any Mantine package:

   ```sh
   pnpm add mantine-blocks @mantine/core @mantine/hooks
   ```

2. Import the blocks stylesheet after Mantine's: its CSS layer then sits above Mantine's, so blocks can build on core styles.

   ```ts
   import "@mantine/core/styles.layer.css";
   import "mantine-blocks/styles.layer.css";
   ```

3. Wrap your app in `BlocksProvider`.

   ```tsx
   import { BlocksProvider } from "mantine-blocks";

   function App() {
   	return <BlocksProvider>{/* Your app */}</BlocksProvider>;
   }
   ```

   It renders `MantineProvider` and passes on its props, except `theme` and `cssVariablesResolver`: it builds the theme from `defaultTheme`, and takes a Mantine theme as `override`.

The docs cover [moving an existing Mantine app](https://nyugue.github.io/mantine-blocks/#existing-mantine-project) and [theming](https://nyugue.github.io/mantine-blocks/#theming).

## License

[MIT](LICENSE)
