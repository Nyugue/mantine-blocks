### New project

Install the package with its Mantine peers:

```bash
pnpm add mantine-blocks @mantine/core @mantine/hooks
```

Import the stylesheets once, at the root of your app. Import Mantine's first, so the blocks' CSS layer sits above it:

```tsx
import "@mantine/core/styles.layer.css";
import "mantine-blocks/styles.layer.css";
```

Wrap your app in `BlocksProvider`. It renders `MantineProvider` and passes on its props, such as `defaultColorScheme`, except `theme` and `cssVariablesResolver`: it builds those from the [theme options](#theming).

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

Some entry points need more packages:

- `mantine-blocks/dates` (DateFilter, DateRangeInput, DateRangePicker): `pnpm add @mantine/dates dayjs` and import `@mantine/dates/styles.layer.css` before the blocks stylesheet.
- `mantine-blocks/datatable` (`useFieldColumns`, `ColumnsMenu`, `SavedViews` and `ExportDialog`, for tables): [mantine-datatable](https://icflorescu.github.io/mantine-datatable/getting-started/) and its `clsx`.
- `mantine-blocks/spotlight` (`CommandPalette`): `pnpm add @mantine/spotlight` and import `@mantine/spotlight/styles.layer.css` before the blocks stylesheet.
- `mantine-blocks/form` (`SchemaForm`): `pnpm add @mantine/form`, and a [Standard Schema](https://standardschema.dev) library such as Zod or Valibot for your schemas.
- `mantine-blocks/refine` (`SchemaForm` and `PermissionGate`, the same blocks bound to a resource and to access control, `useAccess`, which gives a block's `disabledReason` from access control, `ResourceLink`, `useResourceTable`, which loads a page of a resource through the nearest filter scope, `useResourceSelect`, which picks a record for `EntitySelect`, `useResourceFilters` and `toCrudFilters`, which turn filters and search into Refine's `filters`, and `resourceRelationFieldType`, which loads the records of relation fields that name a `resource`): [Refine's core](https://refine.dev/docs/), `pnpm add @refinedev/core @tanstack/react-query @mantine/form`.
- `mantine-blocks/nuqs` (`useUrlFilterState`, which keeps [FilterScope](FilterScope) state in the URL, and `useUrlViewState`, which adds a list's sort and page): [nuqs and its adapter for your router](https://nuqs.dev/docs/adapters).

### Existing Mantine project

1. Add the package: `pnpm add mantine-blocks`.
2. Import `mantine-blocks/styles.layer.css` after Mantine's stylesheets. If you import Mantine's styles without layers (`@mantine/core/styles.css`), import `mantine-blocks/styles.css` after them instead.
3. Replace `MantineProvider` with `BlocksProvider`, and move your theme to `override`. Other props stay as they are.

```diff
- <MantineProvider theme={theme} defaultColorScheme="auto">
+ <BlocksProvider override={theme} defaultColorScheme="auto">
```

`override` is merged last, so your theme's colours, fonts and component settings win over the blocks' theme. Move its `primaryColor` to `defaultTheme` though: badges and the `accent` colour use the palette generated from it, and stay blue otherwise. `BlocksProvider` doesn't take a `cssVariablesResolver`: it uses its own.

Even with your theme in `override`, the switch changes a few defaults. Set them back in `override` if you need to:

- `autoContrast`, `respectReducedMotion` and a pointer cursor on controls are on, and `primaryShade` is 7.
- `ActionIcon` defaults to the `default` variant, and `NumberInput` uses tabular figures.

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
