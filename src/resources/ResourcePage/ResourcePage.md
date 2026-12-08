# ResourcePage

<!-- description: A record's page from its resource: it loads the record, shows the error or that there's none, and heads your content with the title, status badge, id and actions the definition gives -->

```tsx
import { ResourcePage } from "mantine-blocks";
```

## Usage

The header comes from the resource: its `title` field, its `status` field as a badge, the id to copy, and its `actions`, all of them or those `actions` names. An action with `fields` opens its form. Children are the page, or a function of the record, and a `RecordDetails` inside shows the record's fields by name.

<!-- demo:usage -->

## useResourceRecord and useResourceActions

The hooks behind it serve a page of your own: one loads the record through `data.get`, the other gives a `PageHeader` the record's actions.

```tsx
import { PageHeader, useResourceActions, useResourceRecord } from "mantine-blocks";

function CustomerHeader({ id }: { id: string }) {
	const { record } = useResourceRecord<Customer>({ resource: "customers", id });
	const actions = useResourceActions({ resource: "customers", record, actions: ["edit", "cancel"] });

	return <PageHeader title={record?.name} actions={actions} />;
}
```

## Props

<!-- props:start -->

<!-- Generated from ResourcePage.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                        | Default              | Description                                                                                                                                       |
| ---------------- | ------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actions`        | `string[]`                                  | `all of them`        | Which of the resource's `actions` the header shows, in order, the last one as the main button                                                     |
| `breadcrumbs`    | `PageBreadcrumb[]`                          |                      | Above the title                                                                                                                                   |
| `children`       | `ReactNode \| ((record: Row) => ReactNode)` |                      | The page under its header, or a function of the record. A `RecordDetails` inside shows this record's fields by name.                              |
| `description`    | `(record: Row) => ReactNode`                |                      | Under the title, such as dates                                                                                                                    |
| `errorTitle`     | `React.ReactNode`                           | `"This didn't load"` |                                                                                                                                                   |
| `headerChildren` | `React.ReactNode`                           |                      | Before the header's main action, such as the trigger of a dialog                                                                                  |
| `id`             | `RecordId`                                  | required             | The record's id, loaded through the resource's `data.get`                                                                                         |
| `params`         | `Record<string, unknown>`                   |                      | Passed to the resource's `data` after its own `params`, such as the branch to load the record from                                                |
| `resource`       | `string`                                    | required             | The name the resource is registered under. Its `title` field names the page, its `status` field is the badge, and its `actions` are the header's. |
| `retryLabel`     | `string`                                    | `"Retry"`            |                                                                                                                                                   |
| `title`          | `(record: Row) => ReactNode`                |                      | Replaces the record's title                                                                                                                       |

<!-- props:end -->

## API

<!-- api:useResourceRecord:start -->

<!-- Generated from resourceRecord.ts by scripts/docgen.mjs: edit the JSDoc, not this table -->

### useResourceRecord

#### Parameters

| Parameter          | Type                      | Default  | Description                                            |
| ------------------ | ------------------------- | -------- | ------------------------------------------------------ |
| `options.resource` | `string`                  | required | The name the resource is registered under              |
| `options.id`       | `RecordId \| undefined`   | required | The record's id. Without one, nothing loads.           |
| `options.params`   | `Record<string, unknown>` |          | Passed to the resource's `data` after its own `params` |

#### Returns

| Field    | Type                         | Description |
| -------- | ---------------------------- | ----------- |
| `record` | `Row \| undefined`           |             |
| `query`  | `UseQueryResult<Row, Error>` |             |

<!-- api:useResourceRecord:end -->

<!-- api:useResourceActions:start -->

<!-- Generated from resourceActions.ts by scripts/docgen.mjs: edit the JSDoc, not this table -->

### useResourceActions

#### Parameters

| Parameter          | Type               | Default       | Description                                                                 |
| ------------------ | ------------------ | ------------- | --------------------------------------------------------------------------- |
| `options.resource` | `string`           | required      | The name the resource is registered under                                   |
| `options.record`   | `Row \| undefined` | required      | The record they act on. Without it, such as while it loads, there are none. |
| `options.actions`  | `string[]`         | `all of them` | Which of the resource's `actions`, in order                                 |

#### Returns

It returns `PageAction[]`.

<!-- api:useResourceActions:end -->
