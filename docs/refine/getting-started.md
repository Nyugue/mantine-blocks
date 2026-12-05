### Installation

Set up the blocks as the [getting started guide](.) shows, then add Refine's core and the packages `mantine-blocks/refine` builds on:

```bash
pnpm add @refinedev/core @tanstack/react-query @mantine/form @mantine/spotlight
```

Render your `<Refine>` inside `BlocksProvider`, so the blocks get both. Its `routerProvider` reads your router, so with a data router such as React Router's `createBrowserRouter`, `<Refine>` goes in a layout route, as in the example apps:

```tsx
import { Refine } from "@refinedev/core";
import { BlocksProvider } from "mantine-blocks";

export function App() {
	return (
		<BlocksProvider>
			<Refine dataProvider={dataProvider} routerProvider={routerProvider} resources={resources}>
				{/* Your app */}
			</Refine>
		</BlocksProvider>
	);
}
```

Then import the blocks from `mantine-blocks/refine`:

```tsx
import { CommandPalette, PermissionGate, ResourceLink, SchemaForm, useResourceTable } from "mantine-blocks/refine";
```

### Resources

The blocks read each resource's `meta`:

| Meta       | Used for                                                                                                                                                   |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`    | The field that names a record, in `ResourceLink`, `useResourceSelect` and relation fields. Search looks in it when there's no `search`                     |
| `search`   | Fields that search text looks in with `contains`, or a function from the text to Refine's filters, for a backend with its own search                       |
| `idPrefix` | The prefix of the resource's ids, such as `cus_`, so `ResourceLink` can tell a record's resource from its id alone, and `CommandPalette` opens a pasted id |

`ResourceLink` and `CommandPalette` link to the resource's `show` route.

```tsx
<BlocksProvider>
	<Refine
		dataProvider={dataProvider}
		routerProvider={routerProvider}
		resources={[
			{
				name: "customers",
				list: "/customers",
				show: "/customers/:id",
				meta: { title: "name", search: ["name", "email"], idPrefix: "cus_" },
			},
			{ name: "staff", meta: { title: "name" } },
		]}
	>
		{/* Your app */}
	</Refine>
</BlocksProvider>;
```

### Relation fields

Register `resourceRelationFieldType` as the `relation` field type:

```tsx
import { BlocksProvider } from "mantine-blocks";
import { resourceRelationFieldType } from "mantine-blocks/refine";

const fieldTypes = { relation: resourceRelationFieldType };

<BlocksProvider fieldTypes={fieldTypes}>
	<Refine dataProvider={dataProvider} resources={resources}>
		{/* Your app */}
	</Refine>
</BlocksProvider>;
```

A relation field that names a `resource` then loads that resource's records: its filter searches them, table columns show each one as a link, and `SchemaForm` picks one from a search.

```tsx
import { FilterBar, FilterScope } from "mantine-blocks";
import type { FieldDefinition } from "mantine-blocks/core";

const fields: FieldDefinition[] = [{ name: "ownerId", label: "Owner", type: "relation", resource: "staff" }];

<FilterScope fields={fields}>
	<FilterBar />
</FilterScope>;
```

### Access control

`PermissionGate` and `useAccess` ask your `accessControlProvider`. An action is hidden while the check loads, disabled with the `reason` your provider gives when it refuses with one, and hidden when it refuses without one. Set `options.buttons.hideIfUnauthorized` to hide refused actions even with a reason.

```tsx
const accessControlProvider = {
	can: async ({ resource, action }) => {
		if (resource === "invoices" && action === "refund")
			return { can: false, reason: "Only finance can refund invoices" };

		return { can: true };
	},
};

<BlocksProvider>
	<Refine dataProvider={dataProvider} resources={resources} accessControlProvider={accessControlProvider}>
		{/* Your app */}
	</Refine>
</BlocksProvider>;
```

Without an `accessControlProvider`, every action is allowed.
