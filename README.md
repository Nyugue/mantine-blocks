# Mantine blocks

Ready-made [Mantine](https://mantine.dev) components for internal apps and admin panels.

Mantine gives you solid primitives, mantine-blocks aims to provide off the shelf components and views, already plugged to your data sources through resource definitions.

Unofficial project, not affiliated with Mantine.

## Components

See [docs](https://nyugue.github.io/mantine-blocks/) for a full list of components.

## Quickstart

1. Install the package with its peers:

   ```sh
   pnpm add mantine-blocks @mantine/core @mantine/hooks @mantine/charts recharts @mantine/code-highlight @mantine/dates @mantine/dropzone @mantine/notifications @mantine/spotlight @tanstack/react-query dayjs mantine-datatable clsx nuqs
   ```

2. Import the stylesheet once, at the root of your app. It holds the blocks' styles after those of Mantine and mantine-datatable, each in its CSS layer.

   ```ts
   import "mantine-blocks/all.layer.css";
   ```

3. Wrap your app in `BlocksProvider`.

   ```tsx
   import { BlocksProvider } from "mantine-blocks";

   function App() {
   	return <BlocksProvider>{/* Your app */}</BlocksProvider>;
   }
   ```

   It renders `MantineProvider` and passes on its props, except `theme` and `cssVariablesResolver`: it builds the theme from `defaultTheme`, and takes a Mantine theme as `override`.

Lists keep their filters in the URL through [nuqs](https://nuqs.dev), so also wrap your app in [its adapter for your router](https://nuqs.dev/docs/adapters).

The docs cover [moving an existing Mantine app](https://nyugue.github.io/mantine-blocks/#existing-mantine-project) and [theming](https://nyugue.github.io/mantine-blocks/#theming).

## License

[MIT](LICENSE)
