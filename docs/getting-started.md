### New project

Install the package with its peers:

```bash
pnpm add mantine-blocks @mantine/core @mantine/hooks @mantine/charts recharts @mantine/code-highlight @mantine/dates @mantine/dropzone @mantine/notifications @mantine/spotlight @tanstack/react-query dayjs mantine-datatable clsx nuqs
```

Lists keep their filters, sort and page in the URL through [nuqs](https://nuqs.dev), so wrap your app in [its adapter for your router](https://nuqs.dev/docs/adapters).

Import the stylesheet once, at the root of your app. It holds the blocks' styles after those of Mantine and mantine-datatable, each in its CSS layer:

```tsx
import "mantine-blocks/all.layer.css";
```

Wrap your app in `BlocksProvider`. It renders `MantineProvider` and passes on its props, such as `defaultColorScheme`, except `theme`: it builds that from the [theme options](#theming).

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

When rendering on a server, add Mantine's `ColorSchemeScript` as [Mantine's guide for your framework](https://mantine.dev/getting-started/) shows, and set `defaultFormats={{ locale: "en-US" }}` so dates and numbers format the same on the server and in the browser.

Every block comes from `mantine-blocks`, and formatters and the filter model also from `mantine-blocks/core`, which has no React. The blocks that load and save through your resources are set up as [Resources](resources) shows. A `SchemaForm` validates with a [Standard Schema](https://standardschema.dev) library such as Zod or Valibot.

### Existing Mantine project

1. Add the package, and those of its peers from the [install line above](#new-project) that your app lacks. The blocks need Mantine 10 and React 19, and [nuqs's adapter for your router](https://nuqs.dev/docs/adapters) around your app.
2. Import the stylesheets, in one of three ways:
   - `mantine-blocks/all.layer.css` in place of your Mantine imports: it holds Mantine's, mantine-datatable's and the blocks' styles, each in its CSS layer.
   - `mantine-blocks/styles.layer.css`, the blocks' styles alone, after your own imports of each peer's `styles.layer.css`.
   - `mantine-blocks/styles.css` after your imports, if you import Mantine's styles without layers (`@mantine/core/styles.css`).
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

## Theming

`BlocksProvider` builds its Mantine theme with `createTheme(defaultTheme, override)`. `defaultTheme` takes a handful of design options, where a Mantine theme would need palettes of 10 shades and settings on each component:

| Option           | Effect                                                                                                                                                                                                                                                                              |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hues`           | One colour per name, each turned into a 10-shade palette. It uses `MANTINE_HUES`, Mantine's default colours, by default. Mantine blocks also exposes other palettes like `SHADCN_HUES`, `CATPPUCCIN_HUES`, `NORD_HUES`, `DRACULA_HUES`, `GRUVBOX_HUES`, or you can define your own. |
| `primaryColor`   | The hue of Mantine's primary colour. `blue` by default                                                                                                                                                                                                                              |
| `neutralColor`   | The hue that tints the gray and dark palettes, never more strongly than a slate gray. `gray` by default                                                                                                                                                                             |
| `accentColor`    | The hue of links                                                                                                                                                                                                                                                                    |
| `pageBackground` | One colour, with the dark scheme's derived from it, or `{ light, dark }`                                                                                                                                                                                                            |
| `borderColor`    | One colour, with the dark scheme's derived from it, or `{ light, dark }`                                                                                                                                                                                                            |
| `density`        | `compact`, `default` or `comfortable`: the size of controls and the spacing                                                                                                                                                                                                         |
| `cornerRadius`   | Mantine's default radius                                                                                                                                                                                                                                                            |
| `buttonShadow`   | CSS `box-shadow` for buttons                                                                                                                                                                                                                                                        |
| `cardShadow`     | CSS `box-shadow` for cards                                                                                                                                                                                                                                                          |
| `tones`          | The hue of each status tone: `neutral`, `info`, `success`, `warning` and `danger`                                                                                                                                                                                                   |

```tsx
import { BlocksProvider, NORD_HUES } from "mantine-blocks";

export function App() {
	return (
		<BlocksProvider
			defaultTheme={{
				hues: NORD_HUES,
				primaryColor: "teal",
				neutralColor: "blue",
				density: "compact",
				cornerRadius: "md",
			}}
		>
			{/* Your app */}
		</BlocksProvider>
	);
}
```

Your own `hues` should name every Mantine colour and can add more, such as a brand colour:

```tsx
const hues = { ...MANTINE_HUES, brand: "#6d28d9" };

<BlocksProvider defaultTheme={{ hues, primaryColor: "brand" }}>{/* Your app */}</BlocksProvider>;
```

Everything else Mantine's theme can do goes in `override` : fonts, headings, breakpoints, component defaults and styles.

```tsx
<BlocksProvider
	defaultTheme={{ primaryColor: "violet" }}
	override={{
		fontFamily: "Inter, sans-serif",
		components: { Button: { defaultProps: { radius: "xl" } } },
	}}
>
	{/* Your app */}
</BlocksProvider>;
```

The theme also gives Mantine's `AppShell` an `inset` variant, which `AppFrame` and the example apps use: from the `sm` breakpoint, the page sits in a rounded panel beside the sidebar, on a tinted surface that follows the colour scheme. </br> For a frame of your own, pair it with `layout="alt"`, so the sidebar runs the full height, and with `useAppFrame`, whose `phone` tells when to show a header with the burger.

`useBlocksTheme` returns the current options and a setter, so your app can change them while it runs, like the theme editor in this site's header:

```tsx
const [theme, setTheme] = useBlocksTheme();

setTheme((current) => ({ ...current, density: "compact" }));
```

## Provider settings

Besides Mantine's provider props, `BlocksProvider` takes the theme options and the settings that blocks read:

| Prop                   | Effect                                                                       |
| ---------------------- | ---------------------------------------------------------------------------- |
| `defaultTheme`         | The [theme options](#theming) it starts with, which `useBlocksTheme` changes |
| `override`             | Mantine theme settings, merged over the blocks' theme                        |
| `cssVariablesResolver` | CSS variables of your own, set after the blocks' variables so yours win      |
| `linkComponent`        | Renders the blocks' [links](#links), `"a"` by default                        |
| `statuses`             | The colour of each [status](#statuses), by namespace                         |
| `fieldTypes`           | Field types to add or replace, as [Fields](fields) shows                     |
| `resources`            | Your resources, as [Resources](resources) shows                              |
| `can`                  | Your access checks, as [Resources](resources) shows                          |
| `defaultFormats`       | The [formats](#formats) it starts with, which `useFormatSettings` changes    |
| `stores`               | [Stores](#stores) of your own in place of the blocks'                        |

### Links

`linkComponent` gets the link's `href`, its children and Mantine's props, so your router's link fits behind a small adapter:

```tsx
import type { ComponentProps } from "react";
import { Link } from "react-router";

function RouterLink({ href = "", ...others }: ComponentProps<"a">) {
	return <Link to={href} {...others} />;
}

<BlocksProvider linkComponent={RouterLink}>{/* Your app */}</BlocksProvider>;
```

These blocks render their links through it:

- `SidebarNav` items, and so those of `AppFrame` and `SettingsLayout`, with `SettingsLayout`'s back link
- `CommandPalette` places
- `PageHeader` breadcrumbs
- `RecordTable` columns and row actions with an `href`, and so those of `InvoicesTable`
- `MetricCard` with an `href`
- `SignInCard`'s sign-up and forgotten password links
- `ResourceLink`

### Statuses

`statuses` gives each namespace, such as an entity, the colour of its values: a tone (`neutral`, `info`, `success`, `warning` or `danger`) or any theme colour. A namespace is a map of values, or a function for colours that follow a rule. A value without a colour is `neutral`.

```tsx
import type { Statuses } from "mantine-blocks";

const statuses: Statuses = {
	invoice: { draft: "neutral", sent: "info", paid: "success", overdue: "danger" },
	payout: (status) => (String(status).endsWith("_FAILED") ? "danger" : status === "PAID" ? "success" : undefined),
};
```

`StatusBadge` and `StatusMenu` take a namespace, and a field or a column with a `statusNamespace` shows its values as badges in that namespace's colours. `InvoicesTable` and `MembersTable` read `invoice` and `member` by default.

### Formats

`defaultFormats` sets how `DateText`, `MoneyText`, `NumberText`, `RelativeTime` and the cells, filters and inputs built on them format values:

| Setting      | Effect                                                                                                                           |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `locale`     | The browser's language without it. Set it when rendering on a server, so server and browser agree.                               |
| `timeZone`   | The browser's time zone without it, and UTC while a page rendered on a server hydrates                                           |
| `currency`   | ISO 4217 code for amounts that come without one, `"EUR"` by default                                                              |
| `dateFormat` | `"long"` (November 28, 2026), `"medium"` (Nov 28, 2026), `"numeric"` (11/28/2026) or `"iso"` (2026-11-28). `"medium"` by default |
| `hourCycle`  | `"h12"` or `"h23"`, the locale's choice without it                                                                               |

`useFormatSettings` returns them, with the time zone filled in, and a setter, for example to apply a user's preferences:

```tsx
const [formats, setFormats] = useFormatSettings();

setFormats((current) => ({ ...current, dateFormat: "iso", timeZone: "Europe/Paris" }));
```

### Stores

Blocks keep their shared state in stores, and `stores` swaps any of them for one of your own, which code outside React can fill and read:

| Store           | Holds                                                                                                                                    |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `preferences`   | What blocks remember for a user, by key: saved views, column layouts, the sidebar, drawer widths, and the theme and formats once changed |
| `notifications` | The toasts, as `@mantine/notifications` stores them                                                                                      |
| `actions`       | What the command palette lists, from `createActionStore`                                                                                 |
| `shortcuts`     | What the shortcuts dialog lists, from `createShortcutStore`                                                                              |

Without a `preferences` store, blocks keep them in the browser's local storage. To keep them on your backend, fill a store when the user loads and save it when it changes:

```tsx
import { BlocksProvider, createPreferencesStore } from "mantine-blocks";

const preferences = createPreferencesStore(await loadPreferences());

preferences.subscribe(savePreferences);

<BlocksProvider stores={{ preferences }}>{/* Your app */}</BlocksProvider>;
```

`usePreference(key, defaultValue)` reads and writes one of them from a component of your own, as `useState` would.

### Blocks of your own

`useBlocksSettings` returns the provider's `linkComponent`, `statuses` and `fieldTypes`, for components of your own that follow them, such as a link:

```tsx
import { Anchor } from "@mantine/core";
import { useBlocksSettings } from "mantine-blocks";

function OrderLink({ id }: { id: string }) {
	const { linkComponent: Link } = useBlocksSettings();

	return <Anchor renderRoot={(root) => <Link {...root} href={`/orders/${id}`} />}>{id}</Anchor>;
}
```
