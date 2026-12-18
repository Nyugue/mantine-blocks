## New project

Install the package with its peers:

```bash
pnpm add mantine-blocks @mantine/core@10.0.0-alpha.0 @mantine/hooks@10.0.0-alpha.0 @tanstack/react-query nuqs
```

Lists keep their filters, sort and page in the URL through [nuqs](https://nuqs.dev), so wrap your app in [its adapter for your router](https://nuqs.dev/docs/adapters).

Import the stylesheet once, at the root of your app. It holds the blocks' styles after those of Mantine and mantine-datatable, each in its CSS layer:

```tsx
import "mantine-blocks/all.layer.css";
```

Wrap your app in `BlocksProvider`. It renders `MantineProvider` and passes on its props, such as `defaultColorScheme`, except `theme`: it builds that from the [theme options](.#theming).

```tsx
import { BlocksProvider } from "mantine-blocks";

export function App() {
	return (
		<BlocksProvider defaultColorScheme="auto" defaultTheme={{ primaryColor: "violet" }}>
			{/* Your app */}
		</BlocksProvider>
	);
}
```

Every block action, such as a form's submit, a confirmed delete or a palette command, runs as a TanStack Query mutation, and the queries on screen refresh once it succeeds. `BlocksProvider` sets that up in a client of its own. An app that brings its own client builds it with `createQueryClient`, which takes TanStack's options and keeps the app's own `mutationCache` callbacks:

```tsx
import { QueryClientProvider } from "@tanstack/react-query";
import { BlocksProvider, createQueryClient } from "mantine-blocks";

const queryClient = createQueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } });

export function App() {
	return (
		<QueryClientProvider client={queryClient}>
			<BlocksProvider>{/* Your app */}</BlocksProvider>
		</QueryClientProvider>
	);
}
```

The admin kit keeps ra-core's client instead, which refreshes through ra-core's own hooks.

It also renders Mantine's toasts. Show one with `notifications.show` from `mantine-blocks`, which takes [Mantine's options](https://mantine.dev/x/notifications/), so your app doesn't install `@mantine/notifications`. When you give `BlocksProvider` a store of your own in `stores.notifications`, pass `useNotificationsStore()` as `notifications.show`'s second argument, as the blocks do.

When rendering on a server, add Mantine's `ColorSchemeScript` as [Mantine's guide for your framework](https://mantine.dev/getting-started/) shows, and set `defaultFormats={{ locale: "en-US" }}` so dates and numbers format the same on the server and in the browser.

Blocks, hooks, formatters and the filter model all come from `mantine-blocks`. A `SchemaForm` validates with a [Standard Schema](https://standardschema.dev) library such as Zod or Valibot.

## Existing Mantine project

1. Add the package, and those of its peers from the [install line above](#new-project) that your app lacks. The blocks need Mantine 10 and React 19, and [nuqs's adapter for your router](https://nuqs.dev/docs/adapters) around your app.
2. Import the stylesheets, in one of three ways:
   - `mantine-blocks/all.layer.css` in place of your Mantine imports: it holds Mantine's, mantine-datatable's and the blocks' styles, each in its CSS layer.
   - `mantine-blocks/all.css` in their place if you import Mantine's styles without layers (`@mantine/core/styles.css`): the same styles, without layers.
3. Replace `MantineProvider` with `BlocksProvider`, and move your theme to `override`. Other props stay as they are.

```diff
- <MantineProvider theme={theme} defaultColorScheme="auto">
+ <BlocksProvider override={theme} defaultColorScheme="auto">
```

`override` is merged last, so your theme's colours, fonts and component settings win over the blocks' theme. Move its `primaryColor` to `defaultTheme` though: badges and the `accent` colour use the palette generated from it, and stay blue otherwise. A `cssVariablesResolver` of your own stays as it is: its variables are set after the blocks' own.

Even with your theme in `override`, the switch changes a few defaults. Set them back in `override` if you need to:

- `autoContrast`, `respectReducedMotion` and a pointer cursor on controls are on, and `primaryShade` is 7.
- `ActionIcon` defaults to the `default` variant, and `NumberInput` uses tabular figures.

Then move your pages over as [Adopt in an existing app](adopting) shows.
