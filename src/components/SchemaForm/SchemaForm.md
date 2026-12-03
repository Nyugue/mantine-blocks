# SchemaForm

<!-- description: A create or edit form from a schema and the app's fields: inputs from the field types, FormSection for layout, SaveBar or a submit button to save, and the server's errors on their fields -->

```tsx
import { SchemaForm } from "mantine-blocks/form";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SchemaForm.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop            | Type                                   | Default                       | Description                                                                                                                                         |
| --------------- | -------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `action`        | `"create" \| "edit"`                   | `"edit"`                      | `"create"` ends the form with a submit button, `"edit"` shows `SaveBar` once a value changes                                                        |
| `defaultValues` | `Record<string, unknown>`              |                               | The saved record, or a new record's starting values. Change the form's `key` to start over from other values.                                       |
| `errorMessage`  | `React.ReactNode`                      | `"Couldn't save. Try again."` | Shown when `onSubmit` throws something other than an Error                                                                                          |
| `fields`        | `FieldDefinition[]`                    | required                      | Labels and types, as for `FilterScope` and tables. Each field's input comes from its type.                                                          |
| `onSubmit`      | `(values: SchemaOutput<S>) => unknown` | required                      | Saves the schema's output. Throw to keep the form with the message, and give the error `errors`, a message per field, to show them on their fields. |
| `schema`        | `StandardSchemaV1<unknown, unknown>`   | required                      | Validates the values: a Zod, Valibot or any Standard Schema                                                                                         |
| `sections`      | `SchemaFormSection[]`                  | required                      | The groups of fields, each a `FormSection`. Only these fields are edited and saved.                                                                 |
| `submitLabel`   | `React.ReactNode`                      | `"Create"`                    | The submit button of a create form                                                                                                                  |

<!-- props:end -->
