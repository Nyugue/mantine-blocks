# AccessExplainer

<!-- description: Why someone can or can't do something: the verdict, then the roles, groups, direct grants and policies that allow or deny it -->

```tsx
import { AccessExplainer } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from AccessExplainer.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                                 | Default                                                                     | Description                                                               |
| -------------- | ------------------------------------ | --------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `allowed`      | `boolean`                            | required                                                                    | The verdict, as the server decided it from the sources                    |
| `allowedLabel` | `string`                             | `"Allowed"`                                                                 |                                                                           |
| `deniedLabel`  | `string`                             | `"Not allowed"`                                                             |                                                                           |
| `description`  | `React.ReactNode`                    |                                                                             | Under the verdict, such as which source decided                           |
| `effectLabels` | `Record<AccessSourceEffect, string>` | `{ allow: "Allows", deny: "Denies" }`                                       | Shown in each source's badge, by effect                                   |
| `emptyLabel`   | `React.ReactNode`                    | `"No role, group, grant or policy gives this access"`                       | Shown while there's no source                                             |
| `kindLabels`   | `Record<AccessSourceKind, string>`   | `{ role: "Role", group: "Group", grant: "Direct grant", policy: "Policy" }` | Under each source's name, by kind                                         |
| `sources`      | `AccessSource[]`                     | required                                                                    | What allows or denies it, in the order to read them                       |
| `title`        | `React.ReactNode`                    |                                                                             | Replaces the verdict's label, such as "Ines Moreau can't refund payments" |
| `withBorder`   | `boolean`                            | `true`                                                                      | Frames the list                                                           |

<!-- props:end -->

## Styles API

| Selector  | Element                                    |
| --------- | ------------------------------------------ |
| `root`    | The wrapper                                |
| `verdict` | Whether the access is allowed              |
| `list`    | The frame around the sources               |
| `source`  | Each role, group, grant or policy          |
| `effect`  | The badge saying a source allows or denies |
| `empty`   | The message shown when there's no source   |
