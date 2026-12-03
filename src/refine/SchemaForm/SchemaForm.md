# SchemaForm

<!-- description: The SchemaForm of mantine-blocks/form, bound to a Refine resource: it loads the record, saves it with Refine's useForm, and puts the data provider's validation errors on their fields -->

```tsx
import { SchemaForm } from "mantine-blocks/refine";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SchemaForm.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop            | Type                                 | Default                       | Description                                                                                |
| --------------- | ------------------------------------ | ----------------------------- | ------------------------------------------------------------------------------------------ |
| `defaultValues` | `Record<string, unknown>`            |                               | A new record's starting values                                                             |
| `errorMessage`  | `React.ReactNode`                    | `"Couldn't save. Try again."` | Shown when `onSubmit` throws something other than an Error                                 |
| `fields`        | `FieldDefinition[]`                  | required                      | Labels and types, as for `FilterScope` and tables. Each field's input comes from its type. |
| `id`            | `BaseKey`                            |                               | The record to edit. Without it, the route's record on an edit route, or else a new record. |
| `resource`      | `string`                             | `the route's`                 | The Refine resource                                                                        |
| `schema`        | `StandardSchemaV1<unknown, unknown>` | required                      | Validates the values: a Zod, Valibot or any Standard Schema                                |
| `sections`      | `SchemaFormSection[]`                | required                      | The groups of fields, each a `FormSection`. Only these fields are edited and saved.        |
| `submitLabel`   | `React.ReactNode`                    | `"Create"`                    | The submit button of a create form                                                         |

<!-- props:end -->
