# SchemaForm

<!-- description: A create or edit form from sections of fields: inputs and validation from the field types, a schema for what they can't say, FormSection for layout, SaveBar or a submit button to save, and the server's errors on their fields -->

```tsx
import { SchemaForm } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

With a `schema`, a field can be its name alone, and a typo in it doesn't compile. A definition adds what the schema can't say, such as a money amount, a relation or a long text, and its keys win over the schema's:

```tsx
<SchemaForm schema={invoice} sections={["reference", "issuedOn", { name: "total", type: "money" }]} onSubmit={save} />;
```

The type, `required`, `min`, `max`, the options and, from Zod's `.meta({ title })`, the label come from any schema that implements [Standard JSON Schema](https://standardschema.dev/json-schema). A field it can't describe, such as a `z.date()`, needs its `type`.

## A create form

With `mode="create"` the form ends with a submit button. `cols` sets the fields side by side, and those in `fullWidth` take a row of their own. A field with `visibleWhen` is shown, checked and saved only while its condition holds.

<!-- demo:create -->

## Error summary

`errorSummary` lists the fields that have an error, with their labels, above or below the form, and moves the focus there when a save fails. Each links to its field. The server's errors on fields show there too.

<!-- demo:errorSummary -->

## Props

<!-- props:start -->

<!-- Generated from SchemaForm.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                                             | Default                                                                                           | Description                                                                                                                                                                                                                                                                                          |
| ------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cancelLabel`       | `string`                                         | `"Cancel"`                                                                                        |                                                                                                                                                                                                                                                                                                      |
| `children`          | `React.ReactNode`                                |                                                                                                   | Above the fields, such as an `Alert` that says what saving does                                                                                                                                                                                                                                      |
| `cols`              | `number`                                         | `1`                                                                                               | Lays the fields out side by side from the `sm` breakpoint up                                                                                                                                                                                                                                         |
| `defaultValues`     | `Record<string, unknown>`                        |                                                                                                   | The saved record, or a new record's starting values. Change the form's `key` to start over from other values.                                                                                                                                                                                        |
| `errorMessage`      | `React.ReactNode`                                | `"Couldn't save. Try again."`                                                                     | Shown when `onSubmit` throws something other than an Error                                                                                                                                                                                                                                           |
| `errorSummary`      | `false \| "bottom" \| "top"`                     | `false`                                                                                           | Lists the fields that have an error, each with a link to it, above or below them                                                                                                                                                                                                                     |
| `errorSummaryLabel` | `(count: number, formatted: string) => string`   | `` (count, formatted) => count === 1 ? "There's 1 problem" : `There are ${formatted} problems` `` | The error summary's title                                                                                                                                                                                                                                                                            |
| `fullWidth`         | `SchemaFieldName<S>[]`                           |                                                                                                   | Names of the fields that take the whole row when there are several columns, such as a title or a long text                                                                                                                                                                                           |
| `invalidError`      | `React.ReactNode`                                | `"Invalid value"`                                                                                 | Under a value its field type refuses                                                                                                                                                                                                                                                                 |
| `leaveLabel`        | `string`                                         | `"Leave"`                                                                                         |                                                                                                                                                                                                                                                                                                      |
| `leaveMessage`      | `string`                                         | `"You have unsaved changes. Leave without saving?"`                                               | The question before leaving with unsaved changes                                                                                                                                                                                                                                                     |
| `mode`              | `"create" \| "edit"`                             | `"edit"`                                                                                          | `"create"` ends the form with a submit button, `"edit"` shows `SaveBar` once a value changes                                                                                                                                                                                                         |
| `onCancel`          | `() => void`                                     |                                                                                                   | Adds a cancel button before a create form's submit button                                                                                                                                                                                                                                            |
| `onSubmit`          | `(values: SchemaFormValues<S>) => unknown`       | required                                                                                          | Saves the values. Throw to keep the form with the message, and give the error `errors`, a message per field, to show them on their fields.                                                                                                                                                           |
| `requiredError`     | `React.ReactNode`                                | `"Required"`                                                                                      | Under a required field left empty                                                                                                                                                                                                                                                                    |
| `schema`            | `StandardSchemaV1<unknown, unknown>`             |                                                                                                   | Checks the values further than their fields do: a Zod, Valibot or any Standard Schema. Its output is saved over the values, and the fields' names must be its keys. One that describes itself as JSON Schema, such as Zod's, also gives its fields their type, `required`, `min`, `max` and options. |
| `sections`          | `SchemaFormSection<S>[] \| SchemaFormField<S>[]` | required                                                                                          | The fields, or groups of them, `{ title, description, fields }`, each a `FormSection` when it has a title. With a `schema`, a field can be its name alone. Each field's input comes from its type, a `required` one must be filled, and its type's `validate` checks the value.                      |
| `stayLabel`         | `string`                                         | `"Stay"`                                                                                          |                                                                                                                                                                                                                                                                                                      |
| `submitButtonProps` | `ButtonProps`                                    |                                                                                                   | Props of that button, such as `color: "danger"`                                                                                                                                                                                                                                                      |
| `submitLabel`       | `string`                                         | `"Create"`                                                                                        | The submit button of a create form                                                                                                                                                                                                                                                                   |

<!-- props:end -->

## Styles API

| Selector       | Element                                    |
| -------------- | ------------------------------------------ |
| `root`         | The form                                   |
| `header`       | `children`, above the fields               |
| `errorSummary` | The list of errors, with `errorSummary`    |
| `section`      | A section, a `FormSection`                 |
| `fields`       | The grid of fields                         |
| `footer`       | The error and the buttons of a create form |
| `actions`      | The cancel and submit buttons              |
