### Installation

Set up the blocks as the [getting started guide](.) shows. Then give your resources to `BlocksProvider`:

```tsx
import { BlocksProvider } from "mantine-blocks";

export function App() {
	return (
		<BlocksProvider linkComponent={RouterLink} resources={resources} can={can}>
			{/* Your app */}
		</BlocksProvider>
	);
}
```

The resource blocks cache what they load in [TanStack Query](https://tanstack.com/query). `BlocksProvider` uses the `QueryClient` of a `QueryClientProvider` around it, and creates one when there is none.

### Resources

`defineResource` describes a resource once, for every block that loads its records.

```tsx
import { defineResource } from "mantine-blocks";

export const customers = defineResource<Customer>({
	name: "customers",
	title: "name",
	search: ["name", "email"],
	idPattern: "cus_",
	show: (id) => `/customers/${id}`,
	label: "Customers",
	icon: <IconBuildingStore size="1em" />,
	data: {
		list: ({ where, sort, page, pageSize }) => api.customers.list({ where, sort, page, pageSize }),
		get: (ids) => api.customers.byIds(ids),
	},
});

<BlocksProvider resources={[customers, staff]}>{/* Your app */}</BlocksProvider>;
```

| Key             | Used for                                                                                                                                                                                                               |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`          | What blocks and access checks call it                                                                                                                                                                                  |
| `title`         | The field that names a record, in `ResourceLink`, `ResourceSelect`, relation fields and pasted ids. Search looks in it when there's no `search`                                                                        |
| `search`        | Fields that search text looks in with `contains`, or a function from the text to a condition, for a backend with its own search                                                                                        |
| `idPattern`     | How the resource's ids start, such as `cus_`, or a regular expression they match, so `ResourceLink` and `ResourcePalette` find a record from its id alone                                                              |
| `status`        | The field a `ResourcePage` shows as its badge                                                                                                                                                                          |
| `show`          | A record's page, which `ResourceLink`, `ResourcePalette` and a `ResourceTable`'s `id` column link to. It gets the record too once there is one, for a page whose address needs more than the id: `(id, record) => ...` |
| `fields`        | What its lists filter and show, `RecordDetails` names inside a `ResourcePage`, and `ResourceForm` edits when it isn't given any                                                                                        |
| `data`          | Where its records come from: see below                                                                                                                                                                                 |
| `actions`       | Its commands and links by name: see below                                                                                                                                                                              |
| `params`        | Passed to `data` with each request                                                                                                                                                                                     |
| `label`, `icon` | Shown with a pasted id's record in `ResourcePalette`                                                                                                                                                                   |

### Data

A resource's `data` holds plain async functions over what your app already calls, such as your SDK or `fetch`. Write only those your blocks use:

| Function                                                | Returns                    | Used by                                                                                   |
| ------------------------------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------- |
| `list({ where, sort, page, pageSize, params, signal })` | `{ records, total }`       | Tables, relation filters and inputs. Without a page, every match, for an export           |
| `all({ params, signal })`                               | Every record               | The same, for a list small enough that the blocks filter, sort and page it in the browser |
| `get(ids, { params })`                                  | The records with these ids | `ResourceLink`, relation cells and pasted ids. Ids asked for together arrive in one call  |
| `create(values, { params })`                            | The saved record           | `ResourceForm` without an `id`                                                            |
| `update(id, values, { params })`                        | The saved record           | `ResourceForm` with an `id`                                                               |

When its lists trail writes, such as behind a search index, `data.refetchDelay` is how many milliseconds an action or a save waits before refetching.

`where` is the scope's conditions and search text as one [filter tree](fields), in the resource's field names, with relative dates resolved. The record type comes from what these functions return, so `title`, `search` and column names are checked against it.

The blocks cache what they load in your `QueryClient`. After a change made elsewhere, refetch a resource with `invalidateResource(queryClient, "customers")`, from `mantine-blocks`, or every resource without a name. `resourceKey("customers")` is the query key they sit under, for your own calls to the `QueryClient`.

### Actions

A resource's `actions` are its commands and links, each given the record:

```tsx
const customers = defineResource({
	name: "customers",
	data: { list, get },
	actions: {
		edit: { label: "Edit", href: (customer) => `/customers/${customer.id}/edit` },
		extendTrial: {
			label: "Extend trial",
			disabledReason: (customer) => customer.status !== "trialing" && "Only trials can be extended",
			fields: [{ name: "days", label: "Days to add", type: "number" }],
			defaultValues: { days: 14 },
			run: (customer, { days }) => api.customers.extendTrial(customer.id, days),
		},
		cancel: {
			label: "Cancel subscription",
			tone: "danger",
			confirm: (customer) => `${customer.name} loses access at the end of the period.`,
			invalidates: ["auditEvents"],
			successMessage: "Subscription canceled",
			run: (customer) => api.customers.cancel(customer.id),
		},
	},
});
```

An action with `fields` asks for their values first, in a modal with its label as title and button, and `run` gets them. A name in place of a definition, such as `fields: ["ownerId"]`, stands for the resource's field.

A table's rows and a record's page pick actions by name:

```tsx
<ResourceTable resource="customers" columns={["id", "name", "status"]} rowActions={["edit", "extendTrial"]} />;

<ResourcePage resource="customers" id={id} actions={["edit", "extendTrial", "cancel"]}>
	<RecordDetails fields={["email", "country", "ownerId"]} />
</ResourcePage>;
```

Once an action's `run` settles, what the blocks show of its resource refetches and its `successMessage` shows in a toast, as a `ResourceForm`'s `savedMessage` does.

### Tables

`ResourceTable` lists a resource with a `FilterBar` over its fields, and keeps the filters, sort and page in the URL. A field's `sortable: true` lets its column sort and `filterable: true` offers it as a filter, for what your backend can do.

```tsx
const customers = defineResource<Customer>({
	name: "customers",
	fields: [
		{ name: "name", label: "Customer", type: "text", sortable: true, filterable: true },
		{ name: "email", label: "Billing email", type: "text" },
		{ name: "status", type: "enum", options: statuses, filterable: true },
	],
	data: { list, get },
});

<ResourceTable<Customer> resource="customers" columns={["name", "email", "status"]} />;
```

`toolbar` adds to the end of the bar, such as the count or an `ExportDialog`, and `selectionActions` lets rows be selected and shows your bulk actions once some are. Both get the table's controls: its columns, selection, total and `fetchMatching`.

A field without a `label` takes its name in words: `billingEmail` reads "Billing email", `createdAt` "Created date" and `ownerId` "Owner".

`ResourceListPage` puts a `PageHeader` over the table, titled with the resource's name.

Inside a `ViewScope`, the table reads the scope's filters instead, for a page that lays out its own `FilterBar` or saved views.

### A list page of your own

`ResourceTable` is four parts you can lay out yourself: a `ViewScope` that holds the filters, sort and page, `useResourceTable` that loads the page of records, `useFieldColumns` that turns field names into columns, and `RecordTable`. Take them apart when the page needs something between them, such as saved views above the bar or a drawer that opens on a row.

```tsx
function CustomersPage() {
	return (
		<ViewScope resource="customers" defaultValue={{ sort: { field: "createdAt", direction: "desc" } }}>
			<Customers />
		</ViewScope>
	);
}

function Customers() {
	const customers = useResourceTable<Customer>();
	const table = useFieldColumns<Customer>(["name", "status", "plan", "createdAt"], { storeColumnsKey: "customers" });
	const selection = useRecordSelection({ records: customers.records, total: customers.total });

	return (
		<Stack>
			<PageHeader title="Customers" />

			<FilterBar searchPlaceholder="Search customers">
				<ColumnsMenu dataTable={table} />
			</FilterBar>

			<AsyncState error={customers.query.error} onRetry={() => void customers.query.refetch()}>
				<RecordTable<Customer> {...customers.props} {...table} {...selection.props} />
			</AsyncState>

			<SelectionBar selection={selection}>
				<Button size="xs" onClick={() => suspend(selection.target)}>
					Suspend
				</Button>
			</SelectionBar>
		</Stack>
	);
}
```

Everything inside the scope reads the same state, so `SavedViews` or an `ExportDialog` go wherever the page wants them. A bulk action gets `selection.target`: the selected records, or the filters when every match is selected, which `customers.whereOf` turns into the condition your backend takes. The tracker's issue list is built this way.

### Record pages

`ResourcePage` loads a record and heads your content with what the definition gives: the `title` field, the `status` field as a badge, the id and the actions. Its children are the page, or a function of the record.

`useResourceList({ resource, where, sort })` loads related records outside a table, such as a customer's invoices, and stays current after an action.

### A record page of your own

`ResourcePage` is two hooks around a `PageHeader`: `useResourceRecord` loads the record through `data.get`, and `useResourceActions` gives the header its actions. Write the page with them when the header needs what `ResourcePage` doesn't take, such as tabs, or more data loaded before anything shows.

```tsx
function CustomerPage({ id }: { id: string }) {
	const { record: customer, query } = useResourceRecord<Customer>({ resource: "customers", id });
	const actions = useResourceActions<Customer>({ resource: "customers", record: customer });

	if (!customer) return <AsyncState loading={!query.error} error={query.error} onRetry={() => void query.refetch()} />;

	return (
		<Stack>
			<PageHeader
				title={customer.name}
				status={<StatusBadge namespace="customer" value={customer.status} />}
				actions={actions}
			/>
			<RecordDetails record={customer} fields={customerFields} />
		</Stack>
	);
}
```

`actions` lists every action of the resource, or the ones you name with `actions: ["suspend", "refund"]`. Outside a `ResourcePage`, `RecordDetails` takes the `record` and field definitions instead of names.

### Relation fields

A relation field that names a registered `resource` loads that resource's records: its filter searches them, table columns show each one as a link, and `ResourceForm` picks one from a search.

```tsx
import { FilterBar, FilterScope } from "mantine-blocks";
import type { FieldDefinition } from "mantine-blocks/core";

const fields: FieldDefinition[] = [{ name: "ownerId", type: "relation", resource: "staff", filterable: true }];

<FilterScope fields={fields}>
	<FilterBar />
</FilterScope>;
```

### Access control

`BlocksProvider`'s `can` holds your access checks, sync or async. `ResourceGate`, `useAccess` and a resource's `actions` ask it, an action as `{ resource, action, record }` under its name:

```tsx
const can = ({ resource, action, record }) => {
	if (resource === "invoices" && action === "refund") return { can: false, reason: "Only finance can refund invoices" };

	return role.permissions.includes(`${resource}.${action}`);
};

<BlocksProvider resources={resources} can={can}>
	{/* Your app */}
</BlocksProvider>;
```

An action is hidden while the check loads, disabled with the `reason` when `can` refuses with one, and hidden when it refuses without one. Answers are cached and refetch with their resource: after the user's permissions change, call `invalidateResource(queryClient)`. Without `can`, every action is allowed.

### Forms

`ResourceForm` is a `SchemaForm` that loads the record through `data.get` and saves through `data.create` or `data.update`, which return the saved record. Its fields validate themselves: a `required` one must be filled, and its type checks the value, such as an IBAN. A `schema` is optional, for what the fields can't say, and so are `sections`: without them, the form shows every field whose type has an input. Throw to keep the form open, with `errors`, a message per field, on the error to show them on their fields.

```tsx
const customers = defineResource({
	name: "customers",
	fields: [
		{ name: "name", type: "text", required: true },
		{ name: "iban", label: "IBAN", type: "iban", required: true },
		{ name: "seats", label: "Seats", type: "number" },
	],
	data: {
		get: (ids) => api.customers.byIds(ids),
		create: (values) => api.customers.create(values),
		update: (id, values) => api.customers.update(id, values),
	},
});

<ResourceForm
	resource="customers"
	id={id}
	sections={[{ title: "Company", fields: ["name", "iban", "seats"] }]}
	onSaved={(customer) => navigate(`/customers/${customer.id}`)}
/>;
```
