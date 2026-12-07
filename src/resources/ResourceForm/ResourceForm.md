# ResourceForm

<!-- description: A SchemaForm bound to a resource: it loads the record, saves it through the resource's `data`, and puts the validation errors it throws on their fields -->

```tsx
import { ResourceForm } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ResourceForm.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop            | Type                                 | Default                                                             | Description                                                                                                                 |
| --------------- | ------------------------------------ | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `defaultValues` | `Record<string, unknown>`            |                                                                     | A new record's starting values                                                                                              |
| `errorMessage`  | `React.ReactNode`                    | `"Couldn't save. Try again."`                                       | Shown when `onSubmit` throws something other than an Error                                                                  |
| `errorTitle`    | `React.ReactNode`                    | `"This didn't load"`                                                | When the record to edit doesn't load                                                                                        |
| `fields`        | `FieldDefinition[]`                  | `` the resource's `fields` ``                                       |                                                                                                                             |
| `id`            | `RecordId`                           |                                                                     | The record to edit, loaded through `data.get`. Without it, the form creates a record.                                       |
| `invalidError`  | `React.ReactNode`                    | `"Invalid value"`                                                   | Under a value its field type refuses                                                                                        |
| `onSaved`       | `(record: any) => void`              |                                                                     | Runs with the saved record, such as to open its page                                                                        |
| `requiredError` | `React.ReactNode`                    | `"Required"`                                                        | Under a required field left empty                                                                                           |
| `resource`      | `string`                             | required                                                            | The name the resource is registered under. It saves through its `data.create` and `data.update`.                            |
| `retryLabel`    | `string`                             | `"Retry"`                                                           |                                                                                                                             |
| `savedMessage`  | `string`                             |                                                                     | Shown in a toast once the record is saved                                                                                   |
| `schema`        | `StandardSchemaV1<unknown, unknown>` |                                                                     | Checks the values further than their fields do: a Zod, Valibot or any Standard Schema. Its output is saved over the values. |
| `sections`      | `SchemaFormSection[]`                | `every field whose type has an input, in one group without a title` | The groups of fields, each a `FormSection`. Only these fields are edited and saved.                                         |
| `submitLabel`   | `string`                             | `"Create"`                                                          | The submit button of a create form                                                                                          |

<!-- props:end -->
