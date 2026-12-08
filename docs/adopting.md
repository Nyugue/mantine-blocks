Move an existing Mantine app to the blocks one layer at a time, and ship after each step: the provider first, then the app frame, the list pages, the other tables and the detail pages. Each step deletes code of your own.

## 1. Provider

The blocks need Mantine 10 and React 19. Switch to `BlocksProvider` as [getting started](.) shows, then give it what the blocks read from it:

```tsx
import { BlocksProvider } from "mantine-blocks";

<BlocksProvider
	defaultTheme={{ primaryColor: "violet" }}
	override={theme}
	linkComponent={RouterLink}
	statuses={statuses}
	fieldTypes={fieldTypes}
>
	{/* Your app */}
</BlocksProvider>;
```

### Links

Blocks render links, such as sidebar items, link cells, row actions and breadcrumbs, with an `href`. React Router's `Link` takes `to`, so pass an adapter. The adapter is also the place to keep a query parameter, such as the current tenant, on every internal link: add it to `to` when `href` lacks it.

```tsx
import type { ComponentProps } from "react";
import { Link } from "react-router";

export function RouterLink({ href = "", ...others }: ComponentProps<"a">) {
	if (/^https?:/.test(href)) return <a href={href} target="_blank" rel="noreferrer" {...others} />;

	return <Link to={href} {...others} />;
}
```

### Statuses

`statuses` gives each status a colour, either a tone or any theme colour, grouped by namespace. A namespace is a map of values, or a function when your colours follow a rule.

```tsx
import type { Statuses } from "mantine-blocks";

const statuses: Statuses = {
	invoice: { draft: "neutral", sent: "info", paid: "success" },
	order: (status) => (String(status).endsWith("_PAID") ? "success" : "neutral"),
};
```

A field or a column with `statusNamespace: "order"` then shows its values as badges in those colours, and so does `<StatusBadge namespace="order" value={order.status} />`.

### Field types

`fieldTypes` adds or replaces field types. Narrow a type's operators to what your API supports, for example when it has no negative filters:

```tsx
import { builtInFieldTypes } from "mantine-blocks";

const fieldTypes = {
	text: { ...builtInFieldTypes.text, operators: ["contains", "is"] },
	enum: { ...builtInFieldTypes.enum, operators: ["isAnyOf"] },
};
```

### Defaults

Blocks read `theme.components` as Mantine's own components do, so defaults for every table go in your theme:

```tsx
const theme = createTheme({
	components: {
		RecordTable: { defaultProps: { withTableBorder: true, borderRadius: "md", noRecordsText: "Nothing here yet" } },
	},
});
```

## 2. App frame

`AppFrame` replaces your layout's `AppShell`. Its navigation is data: an item with `items` is a group that collapses, `defaultOpened` starts it open, and `keywords` and `shortcut` help `CommandPalette` find and label it.

```tsx
import { AppFrame, CommandPalette, DevTools, type SidebarNavSection, TenantSwitcher } from "mantine-blocks";
import { Outlet, useLocation } from "react-router";

const sections: SidebarNavSection[] = [
	{
		items: [
			{
				label: "Sales",
				icon: <IconReceipt size={16} />,
				defaultOpened: true,
				items: [
					{ label: "Orders", href: "/orders", keywords: ["purchases"], shortcut: ["g", "o"] },
					{ label: "Customers", href: "/customers", shortcut: ["g", "c"] },
				],
			},
		],
	},
];

export function Layout() {
	const { pathname } = useLocation();

	return (
		<AppFrame
			title="Acme"
			sections={sections}
			currentPath={pathname}
			switcher={<TenantSwitcher tenants={tenants} value={tenant} onChange={setTenant} />}
			search={<CommandPalette />}
			devTools={<DevTools panels={panels} />}
			userMenu={{ user: { name: user.name, email: user.email }, onSignOut: signOut }}
		>
			<Outlet />
		</AppFrame>
	);
}
```

`CommandPalette` lists the frame's sections. Add commands of your own with `useActions` from any component under `BlocksProvider`, each with an optional shortcut:

```tsx
import { useActions } from "mantine-blocks";

useActions([{ id: "toggle-theme", label: "Toggle dark mode", shortcut: "mod+j", run: toggleColorScheme }]);
```

A navigation item's `shortcut` only displays its keys. Bind them in your app, since Mantine's hotkeys can't match a sequence such as G then O.

`DevTools` holds panels of your own, such as TanStack Query's devtools. Their production entry also works outside development:

```tsx
import { lazy, Suspense } from "react";

const QueryDevtools = lazy(() =>
	import("@tanstack/react-query-devtools/production").then((module) => ({ default: module.ReactQueryDevtoolsPanel })),
);

const panels = [
	{
		label: "Queries",
		content: (
			<Suspense>
				<QueryDevtools style={{ height: "40vh" }} />
			</Suspense>
		),
	},
];
```

## 3. List pages

A list your API can search, filter and sort goes through a resource: describe it with `defineResource`, mark the fields your API sorts and filters by, and write its `data.list` over your API, as [Resources](resources) shows. `ResourceTable` then lists it with a `FilterBar`, and keeps the filters, sort and page in the URL through [nuqs's adapter for your router](https://nuqs.dev/docs/adapters):

```tsx
import { Stack } from "@mantine/core";
import { PageHeader, ResourceTable } from "mantine-blocks";

const defaultView = { sort: { field: "createdAt", direction: "desc" as const } };

export function OrdersPage() {
	return (
		<Stack>
			<PageHeader title="Orders" />
			<ResourceTable<Order>
				resource="orders"
				columns={["id", "status", "total", "createdAt"]}
				defaultView={defaultView}
			/>
		</Stack>
	);
}
```

Its `columns` are field names, which TypeScript checks against the record type, or columns of your own. It shows an error with a retry, says when the filters leave no record, and reloads after a row action. `toolbar` and `selectionActions` add an export and bulk actions. A page that lays the list out differently wraps the table in a `ViewScope`, or builds on `useResourceTable` and `useFieldColumns`.

A condition every list shares, such as the current tenant, goes in a `FilterScope` around your routes: a scope adds its condition to those of the scopes around it.

## 4. Other tables

A table fed by queries of your own, such as TanStack Query's, uses `RecordTable` directly. It wraps mantine-datatable's `DataTable` and passes every prop through:

| Your table             | `RecordTable`                                                                                       |
| ---------------------- | --------------------------------------------------------------------------------------------------- |
| Rows                   | `records`                                                                                           |
| Loading                | `fetching`                                                                                          |
| Row key                | `idAccessor`, `"id"` by default                                                                     |
| Empty message          | `noRecordsText`                                                                                     |
| Pages                  | `page`, `onPageChange`, `totalRecords` and `recordsPerPage`, all four                               |
| Link cell              | The column's `href`                                                                                 |
| Formatted date, amount | The column's `type`, such as `"datetime"`, `"money"` or `"number"`                                  |
| Any other cell         | The column's `render`                                                                               |
| Row actions            | `rowActions`, with `false` for a hidden one and a `disabledReason`                                  |
| Sub-rows               | `rowExpansion`                                                                                      |
| Refresh button         | None: queries refetch on focus and when a mutation invalidates them, or poll with `refetchInterval` |

```tsx
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { RecordTable } from "mantine-blocks";

const [page, setPage] = useState(1);
const { data, isPending, isPlaceholderData } = useQuery({
	...ordersQuery({ page, count: 20 }),
	placeholderData: keepPreviousData,
});

<RecordTable
	records={data?.items ?? []}
	fetching={isPending || isPlaceholderData}
	page={page}
	onPageChange={setPage}
	totalRecords={data?.totalCount ?? 0}
	recordsPerPage={20}
	columns={[
		{ accessor: "id", title: "Order", href: (order) => `/orders/${order.id}` },
		{ accessor: "total", title: "Total", type: "money" },
		{ accessor: "createdAt", title: "Placed", type: "datetime" },
	]}
	rowActions={(order) => [
		{
			label: "Refund",
			icon: <IconReceiptRefund size={16} />,
			disabledReason: order.refunded ? "Already refunded" : undefined,
			confirm: "The customer gets the total back.",
			run: () => refund(order.id),
		},
	]}
/>;
```

## 5. Detail pages

A detail page is a `PageHeader` over Mantine's `Grid type="container"`: the record's content in the main column, and its properties in a side column with `RecordDetails`.

| Your detail page                    | Blocks                                               |
| ----------------------------------- | ---------------------------------------------------- |
| Loading, error and not found states | `AsyncState` until the record loads                  |
| Title, status badges                | `PageHeader`'s `title` and `status`                  |
| Breadcrumbs                         | None: the sidebar shows the section                  |
| Identifier                          | `CopyableText` in `description`                      |
| Toolbar buttons and links           | `actions`, the main one last, with `run` or `href`   |
| Disabled button with a tooltip      | The action's `disabledReason`                        |
| Confirmation modal                  | The action's `confirm`, with the consequence         |
| Loading button                      | `run` returning the mutation's promise               |
| Grid of labelled values             | `RecordDetails`, whose fields show as their types do |
| Link to a related record            | `ResourceLink`, from the record's id                 |

```tsx
import { Center, Grid, Loader, Stack, Title } from "@mantine/core";
import { AsyncState, CopyableText, MoneyText, PageHeader, RecordDetails, StatusBadge } from "mantine-blocks";
import type { FieldDefinition } from "mantine-blocks/core";

const detailFields: FieldDefinition[] = [
	{ name: "customerId", label: "Customer", type: "relation", resource: "customers", filterable: true },
	{ name: "createdAt", label: "Placed", type: "datetime", filterable: true },
	{ name: "refundedAt", label: "Refunded", type: "datetime", filterable: true },
];

export function OrderPage() {
	const { data: order, error, refetch } = useQuery(orderQuery(id));
	const refund = useMutation(refundOrder);

	if (!order)
		return (
			<AsyncState error={error} onRetry={refetch}>
				<Center h={240}>
					<Loader />
				</Center>
			</AsyncState>
		);

	return (
		<Stack gap="lg">
			<PageHeader
				title={<MoneyText amount={order.total} />}
				status={<StatusBadge namespace="order" value={order.status} />}
				description={<CopyableText value={order.id} size="xs" monospace />}
				actions={[
					{ id: "order-invoice", label: "Invoice", href: `/invoices/${order.invoiceId}` },
					{
						id: "order-refund",
						label: "Refund",
						tone: "danger",
						confirm: "The customer gets the total back.",
						disabledReason: order.refundedAt ? "Already refunded" : undefined,
						run: () => refund.mutateAsync(order.id),
					},
				]}
			/>

			<Grid type="container" gap="xl" breakpoints={{ xs: "30em", sm: "40em", md: "56em", lg: "70em", xl: "90em" }}>
				<Grid.Col span={{ base: 12, md: 8 }}>{/* Lines, history */}</Grid.Col>
				<Grid.Col span={{ base: 12, md: 4 }}>
					<Title order={2} fz="sm" fw={500} c="dimmed" mb="sm">
						Details
					</Title>
					<RecordDetails record={order} fields={detailFields}>
						<RecordDetails.Item label="Tracking">{order.trackingNumber}</RecordDetails.Item>
					</RecordDetails>
				</Grid.Col>
			</Grid>
		</Stack>
	);
}
```

`RecordDetails` leaves out what the order lacks, such as the refund date of an order that wasn't refunded. Put the main column's sections under headings rather than in cards, since the app frame's panel is already the page's surface. On a page with tabs whose lists need the full width, put the grid in the first tab only.
