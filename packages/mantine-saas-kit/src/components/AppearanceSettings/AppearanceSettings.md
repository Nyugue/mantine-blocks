# AppearanceSettings

<!-- description: A user's light, dark or system theme, each shown as a small preview, and the density of the app, which Mantine and the provider's theme apply at once -->

```tsx
import { AppearanceSettings } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from AppearanceSettings.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                                          | Default                                                                  | Description                                                                                                                                                                                                       |
| ------------------ | --------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `colorSchemeLabel` | `string`                                      | `"Theme"`                                                                |                                                                                                                                                                                                                   |
| `darkLabel`        | `string`                                      | `"Dark"`                                                                 |                                                                                                                                                                                                                   |
| `densityLabel`     | `string`                                      | `"Density"`                                                              |                                                                                                                                                                                                                   |
| `densityLabels`    | `Record<Density, string>`                     | `{ compact: "Compact", default: "Default", comfortable: "Comfortable" }` |                                                                                                                                                                                                                   |
| `errorMessage`     | `React.ReactNode`                             | `"That didn't work. Try again."`                                         | Shown when `onChange` throws something other than an Error                                                                                                                                                        |
| `lightLabel`       | `string`                                      | `"Light"`                                                                |                                                                                                                                                                                                                   |
| `onChange`         | `(value: AppearanceSettingsValue) => unknown` |                                                                          | Gets the settings after each change, before Mantine and the provider apply them, such as to keep them on your server. It may be async: the choice stays pending, then shows the error and goes back if it throws. |
| `systemLabel`      | `string`                                      | `"System"`                                                               | Follows the device's setting                                                                                                                                                                                      |
| `value`            | `AppearanceSettingsValue`                     |                                                                          | Settings to show in place of Mantine's colour scheme and the provider's density, which it then leaves alone                                                                                                       |
| `withDensity`      | `boolean`                                     | `true`                                                                   | Adds a choice of density, the size of controls and the spacing, which the provider's theme applies                                                                                                                |

<!-- props:end -->

## Styles API

| Selector      | Element                                        |
| ------------- | ---------------------------------------------- |
| `root`        | The wrapper                                    |
| `colorScheme` | The choice of theme                            |
| `option`      | Each theme's card                              |
| `preview`     | The drawing of an app in a theme               |
| `optionLabel` | The radio and the name under a theme's drawing |
| `density`     | The choice of density                          |
