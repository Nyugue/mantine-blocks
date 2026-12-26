# mantine-admin-kit

A whole admin panel built from definitions of your resources, on [Mantine](https://mantine.dev) and [ra-core](https://marmelab.com/ra-core/), react-admin's headless core.

## Install

```bash
pnpm add mantine-admin-kit ra-core react-hook-form react-router react-router-dom mantine-blocks react react-dom @mantine/core@10.0.0-alpha.1 @mantine/hooks@10.0.0-alpha.1 @tanstack/react-query nuqs
```

Import the stylesheet once, at the root of your app:

```tsx
import "mantine-admin-kit/all.layer.css";
```

## Usage

```tsx
import { Admin, defineResource } from "mantine-admin-kit";

const customers = defineResource({
	name: "customers",
	fields: [
		{ name: "name", type: "text", required: true },
		{ name: "email", type: "email" },
	],
});

export function App() {
	return <Admin dataProvider={dataProvider} resources={[customers]} />;
}
```

`dataProvider` is ra-core's [adapter to your API](https://marmelab.com/ra-core/dataproviders/).

## Docs

- [Guide](https://nyugue.github.io/mantine-blocks/admin-kit)
- [Every component, with demos and props](https://nyugue.github.io/mantine-blocks/)
