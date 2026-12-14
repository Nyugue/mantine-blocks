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

Status badges take their tone from `BlocksProvider`'s `statuses`, under these namespaces, which each component's `statusNamespace` changes:

| Namespace  | Components                           |
| ---------- | ------------------------------------ |
| `member`   | `MembersTable`                       |
| `invoice`  | `InvoicesTable`                      |
| `run`      | `RunsTable`, `RunAttempts`           |
| `delivery` | `WebhooksTable`, `WebhookDeliveries` |

```tsx
const statuses = {
	member: { active: "success", invited: "info", suspended: "neutral" },
	invoice: { paid: "success", due: "warning", overdue: "danger" },
	run: { queued: "neutral", running: "info", succeeded: "success", failed: "danger" },
	delivery: { succeeded: "success", pending: "info", failed: "danger" },
} as const;

export function App() {
	return <BlocksProvider statuses={statuses}>{/* Your app */}</BlocksProvider>;
}
```
