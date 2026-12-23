# mantine-blocks

Components for any [Mantine](https://mantine.dev) app, from a status badge to a whole list page, fed through props.

## Install

```bash
pnpm add mantine-blocks react react-dom @mantine/core@10.0.0-alpha.0 @mantine/hooks@10.0.0-alpha.0 @tanstack/react-query nuqs
```

Import the stylesheet once, at the root of your app:

```tsx
import "mantine-blocks/all.layer.css";
```

## Usage

```tsx
import { BlocksProvider, SchemaForm } from "mantine-blocks";

export function App() {
	return (
		<BlocksProvider defaultColorScheme="auto" defaultTheme={{ primaryColor: "violet" }}>
			<SchemaForm
				mode="create"
				sections={[{ name: "email", type: "email", required: true }]}
				onSubmit={(values) => api.invites.create(values)}
			/>
		</BlocksProvider>
	);
}
```

`BlocksProvider` renders `MantineProvider`, so an app doesn't render its own.

## Docs

- [Guide](https://nyugue.github.io/mantine-blocks/blocks)
- [Every component, with demos and props](https://nyugue.github.io/mantine-blocks/)
