`mantine-admin-kit` builds a whole admin panel from definitions of your resources, with the blocks as its interface. It runs on [ra-core](https://marmelab.com/ra-core/), react-admin's headless core, so react-admin's data providers, auth providers and translations work with it. The [e-commerce example](examples/ecommerce) is one, a port of react-admin's demo.

## Install

Install the package with ra-core, the blocks and their peers:

```bash
pnpm add mantine-admin-kit ra-core react-hook-form react-router react-router-dom mantine-blocks @mantine/core@10.0.0-alpha.0 @mantine/hooks@10.0.0-alpha.0 @tanstack/react-query nuqs
```

Import the stylesheet once, at the root of your app:

```tsx
import "mantine-admin-kit/all.layer.css";
```

It holds Mantine's, the blocks' and the SaaS kit's styles, each in its CSS layer. In an app that imports Mantine's styles without layers, import `mantine-admin-kit/all.css` instead.

ra-core takes React Router 6 or 7, through `react-router-dom`. On React Router 8, point `react-router-dom` at `react-router` in your `package.json`:

```json
"react-router-dom": "npm:react-router@^8"
```

### In a framework

In React Router's framework mode, give the panel a splat route and its path as `basename`:

```ts
// app/routes.ts
route("admin/*", "routes/admin.tsx"),
```

```tsx
// app/routes/admin.tsx
export default function AdminRoute() {
	return <Admin basename="/admin" dataProvider={dataProvider} resources={resources} />;
}
```

The server renders only its loading state, since ra-core loads permissions and records in the browser.

Next.js puts no React Router around the panel, so ra-core creates its own, which needs a browser. Load the panel in the browser only, as react-admin's [Next.js guide](https://marmelab.com/react-admin/NextJs.html) does:

```tsx
// app/admin/page.tsx
"use client";

import dynamic from "next/dynamic";

const AdminApp = dynamic(() => import("./AdminApp"), { ssr: false });

export default function AdminPage() {
	return <AdminApp />;
}
```

## A panel from your resources

Describe each resource with `defineResource`, then give them to `Admin` with a [data provider](https://marmelab.com/ra-core/dataproviders/), ra-core's adapter to your API:

```tsx
import { Admin, defineResource } from "mantine-admin-kit";
import simpleRestProvider from "ra-data-simple-rest";

const customers = defineResource<Customer>({
	name: "customers",
	title: (customer) => `${customer.first_name} ${customer.last_name}`,
	fields: [
		{ name: "first_name", type: "text", sortable: true },
		{ name: "last_name", type: "text", sortable: true },
		{ name: "total_spent", type: "money", sortable: true },
	],
});

const orders = defineResource<Order>({
	name: "orders",
	status: "status",
	fields: [
		{ name: "reference", type: "text", sortable: true },
		{ name: "customer_id", type: "relation", resource: "customers", filterable: true },
		{
			name: "status",
			type: "enum",
			statusNamespace: "order",
			filterable: true,
			options: [
				{ value: "ordered", label: "Ordered" },
				{ value: "delivered", label: "Delivered" },
			],
		},
		{ name: "total", type: "money", sortable: true, filterable: true },
	],
	actions: {
		deliver: {
			label: "Mark as delivered",
			disabledReason: (order) => (order.status === "ordered" ? undefined : "It's already delivered"),
			update: { status: "delivered" },
		},
	},
});

const statuses = { order: { ordered: "info", delivered: "success" } } as const;

export function App() {
	return (
		<Admin
			dataProvider={simpleRestProvider("https://api.example.com")}
			resources={[orders, customers]}
			statuses={statuses}
		/>
	);
}
```

`Admin` gives each resource its routes, an entry in the sidebar, and three pages:

- a list, with a column per field, a search, a filter for each `filterable` field, tabs of saved views, and a button to create a record. Selecting rows opens a bar that deletes them or runs the resource's actions on them;
- a page per record: a link back to the list beside its title, then its status and actions in the header beside Edit and Delete; a tab for each resource whose records point to it, such as a customer's orders; and beside them its other fields, by section, whose values edit in place;
- forms to create and edit a record, by section, with an input per field, checked against `required` and its type's rules. The edit form leads back to the record's page, and the create form to the list.

Changes save at once, with no message: the page shows the new values while they're sent, and takes a failed change back, with its error. A value edited in place on a record's page saves the same way, where the resource has an edit form that `canAccess` allows, and shows its error under it. Delete asks first, as does an action with a `confirm`, whose question then stays open until the server agrees, or shows its error. `Create`, `Edit` and `useBulkDeleteAction` take `mutationMode: "undoable"` for a message that offers to undo instead.

A list's saved views keep its search, filters, sort, page size and columns under a name. They're kept with its column layout in `BlocksProvider`'s preferences, under `mantine-admin-kit.list.<resource>`, while the list in use stays in ra-core's store, which signing out empties.

The sidebar's search, or <kbd>⌘</kbd> <kbd>K</kbd>, opens a command palette. It goes to a resource's list, runs the actions of the page you're on, and finds records in every resource with a record page, through each one's `q` filter, or through one search of your API with `ResourcePalette`'s `resolveSearch`. A pasted id opens its record, through `getOne` on each resource whose `idPattern` it matches, or through `resolveId`. Pass them as `<Layout search={<ResourcePalette resolveSearch={…} resolveId={…} />} />`, each giving `{ resource, record }` pairs.

A record's page is at `/<resource>/<id>`, and its edit form at `/<resource>/<id>/edit`. To link to them, take `useCreatePath` from the kit, which takes ra-core's arguments; ra-core's own leads to `/<id>/show`, which opens the record's page.

## Resource definitions

| Option                                | Effect                                                                                                                                                                      |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`                                | The name the data provider knows it by, such as `"orders"`                                                                                                                  |
| `fields`                              | What its pages show, in order, each a [field](fields) of a [type](fields#built-in-types). A `relation` with a `resource` shows the record it points to, linked to its page. |
| `title`                               | What names a record: a field, or a function of the record. By default, the first of its fields named `name`, `title`, `label` or `reference`                                |
| `status`                              | The field its record page shows as a badge beside the title                                                                                                                 |
| `owner`                               | Who a record is assigned to, compared with the id of the `authProvider`'s `getIdentity`                                                                                     |
| `created`, `updated`, `closed`, `due` | When a record was created, last changed, done and is due                                                                                                                    |
| `views`                               | The built-in views its list offers after All, in order, or `false` for none: each one its fields allow by default                                                           |
| `idPattern`                           | How its ids start, such as `"ord_"`, or a pattern they match, so the command palette opens a pasted id                                                                      |
| `label`                               | Its name for people, such as in the sidebar: `resources.<name>.name` from the `i18nProvider` by default, else the name in words                                             |
| `group`                               | The sidebar section it shares with the dashboards and pages of the same `group`, such as `"Catalog"`: the Resources section by default                                      |
| `icon`                                | Its icon in the sidebar, the command palette and its metrics, an element such as `<IconUsers />`                                                                            |
| `sort`                                | The order its list starts in, such as `{ field: "date", order: "DESC" }`, and its records on other records' pages                                                           |
| `columns`                             | The fields its list shows, in order, the others hidden until its Columns menu shows them: its first six fields and its title by default                                     |
| `sections`                            | Groups of its fields, each with a `title`, a `description` and its `fields`, for its record page's side column and its forms: one group of every field by default           |
| `actions`                             | Its record page's buttons, by name                                                                                                                                          |
| `collectionActions`                   | Its list page's buttons for the whole collection rather than its records, by name, before Create: each a `run({ dataProvider, values })` or an `href`                       |
| `list`, `show`, `edit`, `create`      | A page of your own in place of the built one, or `false` for none                                                                                                           |
| `delete`                              | `false` hides Delete on its record page and in its list's selection bar                                                                                                     |

A list offers a built-in view, after All, when the resource declares what it needs and those fields are `filterable`. Each is an ordinary set of filters, so it asks nothing new of the data provider:

| View        | Shows                                                    | Needs                                       |
| ----------- | -------------------------------------------------------- | ------------------------------------------- |
| `open`      | Records whose status is at the `todo` or `started` stage | `status` with stages                        |
| `mine`      | The user's records, open ones if the status has stages   | `owner`                                     |
| `attention` | Records whose status is coloured `warning` or `danger`   | `status` with those colours                 |
| `overdue`   | Open records due before today, the most overdue first    | `status` with stages, `due`                 |
| `done`      | Records at the `done` stage, done in the last 7 days     | `status` with stages, `closed` or `updated` |
| `new`       | Records created in the last 7 days                       | `created`                                   |
| `stale`     | Open records not changed for 30 days                     | `status` with stages, `updated`             |

Without `closed`, Done recently takes the records updated in the last 7 days, which also catches one done long ago and edited since. A view that would filter as an earlier one does is left out.

A field that only the system or an action changes, such as an order's total, is `disabled`: its record page and its edit form show it without letting it change, and its create form leaves it out.

An action has a `label`, and may have an `icon` element such as `<IconX />` and a `tone`. Its `confirm`, a consequence or a function of the record that gives one, asks first, and `cancelLabel` names the button that doesn't run it, such as "Keep order". Its `hidden(record)` leaves it out where it doesn't apply, and `disabledReason(record)` shows it unavailable, with why. It can ask for values first, in a dialog: `fields` takes the names of the resource's fields, which start from the record's values, or fields of its own, which start from `defaultValues`. It does one of three things:

- `update`: the changes to save to the record, or a function of the record and the values that gives them
- `run(record, { dataProvider, values })`: code of your own, which may be async, after which the page loads again
- `href(record)`: a link, with a `target` if needed

Once it's done, an action shows its `successMessage` if it has one.

With an `authProvider` that has `canAccess`, an action shows only where `canAccess({ action, resource, record })` allows it, with the action's name as `action`, as Create, Edit and Delete do with theirs.

The first two also show in the bar of rows selected in the list, where they apply to each record they're available for and ask for their values once. The question starts with how many, such as "Applies to the 2 selected orders." or "Applies to 1 of the 2 selected orders." A field named there starts from the value the records share, and a `confirm` that gives each record its own text asks ra-core's `ra.message.bulk_update_content` question. An `update` object saves them in one `updateMany`, and an `update` function one by one.

```tsx
restock: {
	label: "Restock",
	fields: [{ name: "quantity", type: "number", required: true, min: 1 }],
	update: (product, { quantity }) => ({ stock: product.stock + quantity }),
},
```

## Filters

The list sends its filters to the data provider in the format of FakeRest, which react-admin's demos run on: `q` for the search, then per field its name for equality, or the name with a suffix: `_q` for text it contains, `_neq`, `_gt`, `_lt`, `_gte` and `_lte`, `_eq_any` and `_neq_any` for a choice, `_inc_any` and `_ninc_any` for a list. A relation's ids go as strings. For an API with other names, map them before the data provider sends them, such as with ra-core's `withLifecycleCallbacks`:

```tsx
import { withLifecycleCallbacks } from "ra-core";
import simpleRestProvider from "ra-data-simple-rest";

const dataProvider = withLifecycleCallbacks(simpleRestProvider("https://api.example.com"), [
	{
		resource: "orders",
		beforeGetList: async ({ filter: { status_eq_any, customer_id_eq_any, ...filter }, ...params }) => ({
			...params,
			filter: { ...filter, status: status_eq_any, customer_id: customer_id_eq_any?.map(Number) },
		}),
	},
]);
```

A date range stays relative in the address, such as `date_within: { last: 30, unit: "day" }`, so a shared link to the last 30 days still means the last 30 days a week later. `Admin` turns it into `date_gte` and `date_lt` days on each request, in the panel's time zone.

## Home, inbox and dashboards

`withHome` puts the kit's Home at the root, first in the sidebar: the records opened last, and a card per resource with its count, under its `group`. A `dashboard` of your own takes the root instead. `inboxProvider` adds an Inbox page, second in the sidebar with the unread count. It's an object over your API, or over a service such as Knock: `getNotifications({ cursor })` gives a page of notifications, newest first, with the `nextCursor`, `getUnreadCount()` the count, `setRead(notification, read)` marks one, and `archive` and `markAllRead`, when given, add those actions. `pages` adds pages of your own, each `{ path, label, icon, component }`, with its route and its entry in the sidebar's Tools section, or its `group`'s. A record's page, a list and a dashboard have a star that adds them to the sidebar's Favorites, kept in `BlocksProvider`'s `favorites` store, the browser's local storage unless you give one. The Favorites, Dashboards and Resources sections fold by their label.

`dashboards` are pages at `/dashboards/<name>`, in the sidebar's Dashboards section: each a `name`, a `label`, an `icon` and `ResourceDashboard`'s props, or a `component` of your own. `ResourceDashboard` builds a dashboard from metrics over your resources. A metric counts a resource's records through the data provider, or adds up one of their fields with `sum`, shown in that field's format, beside the resource's icon unless it has an `icon` of its own. `filter` picks the records, as the data provider takes filters, and `period` names the date field that the dashboard's period applies to, the last 30 days at first, kept in the preferences under `storageKey` (`mantine-admin-kit.dashboard.<name>` for one of `dashboards`), or in the address under `urlKey`. A metric links to its resource's list on the same filters, `compare` adds the change from the period before, and a chart `type`, such as `"area"`, draws each day of the period, or each week past two months and each month past a year. Children come under the metrics, such as a `ResourceTable` that loads a `resource`'s records itself, in its definition's `sort` and without checkboxes:

```tsx
import { type DashboardDefinition, ResourceTable } from "mantine-admin-kit";
import { Panel } from "mantine-blocks";

const dashboards: DashboardDefinition[] = [
	{
		name: "sales",
		label: "Sales",
		metrics: [
			{
				label: "Revenue",
				resource: "orders",
				sum: "total",
				period: "date",
				filter: { status_neq: "cancelled" },
				compare: true,
			},
			{ label: "Pending reviews", resource: "reviews", filter: { status: "pending" } },
			{ label: "Revenue per day", type: "area", resource: "orders", sum: "total", period: "date" },
		],
		children: (
			<Panel title="Pending orders" bodyPadding={0}>
				<ResourceTable resource="orders" filter={{ status: "ordered" }} omit={["status"]} />
			</Panel>
		),
	},
];

<Admin withHome dashboards={dashboards} resources={resources} dataProvider={dataProvider} />;
```

A sum or a chart loads every record of its period, a page at a time. For large tables, mantine-blocks' [`Dashboard`](blocks/Dashboard) takes metrics with a `query` of your own, which can ask your API for the total.

## Sign-in

With an `authProvider`, `Admin` signs people in at `/login` with an email and a password, and shows who is signed in at the bottom of the sidebar, from the provider's `getIdentity`, with a way to sign out. The provider's `login` receives the email as `email`, and as `username` for a provider written for react-admin's own form, the `password`, and the `method`: `"password"`, or `"link"` when `Login`'s `methods` include it. With `providers`, each button calls `login({ provider })` with the provider's `value`. `requireAuth` waits for the provider's `checkAuth` before showing any page.

`loginPage` takes a page of your own, or `Login` with the props of [`SignInCard`](saas-kit/SignInCard), such as a `description`:

```tsx
<Admin authProvider={authProvider} requireAuth loginPage={<Login description="Use your work email" />} />;
```

The provider's `canAccess` says what each person may do, and the kit shows Create, Edit, Delete and a resource's actions only where it allows them. An admin that only reads needs no `create: false`, `edit: false` and `delete: false` on each resource:

```tsx
const authProvider: AuthProvider = {
	// login, logout, checkAuth, getIdentity
	canAccess: async ({ action }) => action === "list" || action === "show",
};
```

## Pages of your own

A page of your own takes the kit's parts. `List`, `Show`, `Edit` and `Create` load and save the records as react-admin's do, with the built pages' defaults: `List` starts in the definition's `sort` and loads 50 rows at a time as it scrolls, or 25 a page, and `Edit` and `Create` go to the record page once saved. `DataTable`, `ReferenceField`, `SimpleForm`, `TabbedForm` and `TabbedShowLayout` take react-admin's props, and `ResourceFilterBar`, `ResourceTable`, `ResourceDetails`, `ResourceForm` and `ResourceInput` follow the definition. In a `List`, `ResourceFilterBar` holds the Columns menu of the `DataTable` under it. `ResourceDetails` shows the definition's `fields`, by name, or all of them but those it `omit`s. `ResourceDetailPage` is the built record page, with `Show`'s props, and its children go in its main column, before its related records:

```tsx
import { Panel } from "mantine-blocks";
import {
	Edit,
	List,
	ResourceDetailPage,
	ResourceFilterBar,
	ResourceInput,
	ResourceTable,
	SimpleForm,
} from "mantine-admin-kit";

function OrderList() {
	return (
		<List>
			<ResourceFilterBar />
			<ResourceTable omit={["returned"]} />
		</List>
	);
}

function OrderShow() {
	return (
		<ResourceDetailPage>
			<Panel title="Notes">…</Panel>
		</ResourceDetailPage>
	);
}

function OrderEdit() {
	return (
		<Edit>
			<SimpleForm>
				<ResourceInput source="status" />
			</SimpleForm>
		</Edit>
	);
}

const orders = defineResource<Order>({ name: "orders", fields, list: OrderList, show: OrderShow, edit: OrderEdit });
```

A record page's `actions` function gets the record and the built actions, so a page of your own adds to them, such as `(order, actions) => [...actions, link]`, rather than replacing them.

`DataTable`'s `bulkActions` are the actions of the bar that opens when rows are selected, as [`SelectionBar`](blocks/SelectionBar) takes them: Delete by default, and on a `ResourceTable` the definition's actions too, unless it has `delete: false`. `bulkActionButtons`, as in react-admin, puts buttons of your own in their place, and `useBulkDeleteAction()` gives Delete back to `bulkActions`, asking first unless given `mutationMode: "undoable"`. On a `ResourceTable` the buttons come after its actions, and `false` leaves the rows without checkboxes, as the built record pages do for their lists of related records.

## Layout

`layout` takes ra-core's layout component, or a `Layout` element with the props of [`AppFrame`](blocks/AppFrame): a `banner` above the pages, `sections` after the resources' one, and a `userMenu`, such as `AdminUserMenu` with `Menu.Item`s of your own before Sign out:

```tsx
import { Menu } from "@mantine/core";
import { IconChartBar } from "@tabler/icons-react";
import { Admin, AdminUserMenu, Layout } from "mantine-admin-kit";
import { SystemBanner } from "mantine-blocks";

<Admin
	layout={
		<Layout
			banner={<SystemBanner kind="environment">Staging</SystemBanner>}
			sections={[{ items: [{ label: "Reports", href: "/reports", icon: <IconChartBar /> }] }]}
			userMenu={
				<AdminUserMenu>
					<Menu.Item component="a" href="/profile">
						Profile
					</Menu.Item>
				</AdminUserMenu>
			}
		/>
	}
/>;
```

A `DevTools` goes in `devTools`, beside the user menu at the bottom of the sidebar: `<Layout devTools={<DevTools panels={[{ label: "Jobs", content: <JobsPanel /> }]} />} />`.

## Settings

`Admin` takes ra-core's `<Admin>` props, such as `authProvider`, `i18nProvider` and `basename`, and the [theme and settings](.) of `BlocksProvider`, which it renders. Its texts come from the `i18nProvider`, in English by default. ra-core's telemetry is off unless you set `disableTelemetry={false}`.

Every list loads its next records as its end scrolls into view, with a Load more button as a fallback. `pagination="pages"` gives them pages instead, and `InfiniteList` stays endless whatever it says, as react-admin's does.

The theme sets the kit's defaults by component name, as for Mantine's: `ResourceList` for `List`, since Mantine has a `List`, such as `ResourceList: { defaultProps: { perPage: 50 } }`. `ResourceDashboard`, `Layout` and `ResourceFilterBar` take their block's Styles API under their own name too.

Amounts are in the currency's minor unit, such as cents for USD, as in `MoneyText`.
