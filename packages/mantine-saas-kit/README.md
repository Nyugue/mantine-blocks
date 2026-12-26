# mantine-saas-kit

The pages every SaaS app has, on [Mantine](https://mantine.dev): sign-in, workspaces, members, billing, API keys and webhooks, fed through props.

## Install

```bash
pnpm add mantine-saas-kit mantine-blocks react react-dom @mantine/core@10.0.0-alpha.1 @mantine/hooks@10.0.0-alpha.1 @tanstack/react-query nuqs
```

Import the stylesheet once, at the root of your app:

```tsx
import "mantine-saas-kit/all.layer.css";
```

## Usage

```tsx
import { BlocksProvider } from "mantine-blocks";
import { SignInCard } from "mantine-saas-kit";

export function App() {
	return (
		<BlocksProvider>
			<SignInCard signUpHref="/sign-up" onSubmit={(values) => api.auth.signIn(values)} />
		</BlocksProvider>
	);
}
```

## Docs

- [Guide](https://nyugue.github.io/mantine-blocks/saas-kit)
- [Every component, with demos and props](https://nyugue.github.io/mantine-blocks/)
