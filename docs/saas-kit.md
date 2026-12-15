## Install

Install the package with the blocks and their peers:

```bash
pnpm add mantine-saas-kit mantine-blocks @mantine/core@10.0.0-alpha.0 @mantine/hooks@10.0.0-alpha.0 @tanstack/react-query nuqs
```

Import the stylesheet once, at the root of your app, in place of the blocks' `all.layer.css`. It holds Mantine's, the blocks' and the kit's styles, each in its CSS layer:

```tsx
import "mantine-saas-kit/all.layer.css";
```

In an app that imports Mantine's styles without layers, import `mantine-saas-kit/all.css` instead.

Its components take their theme and settings from `BlocksProvider`, set up as [the blocks' guide](blocks) shows.

## Statuses

Status badges take their tone from `BlocksProvider`'s `statuses`, under these namespaces, which each component's `statusNamespace` changes. `saasStatuses` holds a tone for each of the kit's statuses:

| Namespace      | Components                           |
| -------------- | ------------------------------------ |
| `member`       | `MembersTable`                       |
| `invoice`      | `InvoicesTable`                      |
| `subscription` | `BillingOverview`                    |
| `run`          | `RunsTable`, `RunAttempts`           |
| `delivery`     | `WebhooksTable`, `WebhookDeliveries` |

```tsx
import { BlocksProvider } from "mantine-blocks";
import { saasStatuses } from "mantine-saas-kit";

export function App() {
	return <BlocksProvider statuses={saasStatuses}>{/* Your app */}</BlocksProvider>;
}
```
