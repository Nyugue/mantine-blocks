# CodeSnippetTabs

<!-- description: The same request in several languages, on tabs that remember the reader's pick for every snippet in the app -->

```tsx
import { CodeSnippetTabs } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from CodeSnippetTabs.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop         | Type            | Default           | Description                                                                                                     |
| ------------ | --------------- | ----------------- | --------------------------------------------------------------------------------------------------------------- |
| `snippets`   | `CodeSnippet[]` | required          | The same code in each language, a tab each                                                                      |
| `storageKey` | `string`        | `"code-snippets"` | Keeps the picked `value` in the preferences under this key, shared by every `CodeSnippetTabs` with the same one |

<!-- props:end -->
