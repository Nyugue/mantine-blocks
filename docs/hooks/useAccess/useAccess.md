# useAccess

<!-- description: Checks Refine's access control for what isn't a single action, such as a form's `readOnly` or a page header's actions, and gives its reason as a block's `disabledReason` -->

```tsx
import { useAccess } from "mantine-blocks/refine";
```

## Usage

<!-- demo:usage -->

## API

<!-- api:start -->

<!-- Generated from useAccess.ts by scripts/docgen.mjs: edit the JSDoc, not this table -->

### Parameters

| Parameter          | Type                                                                                                | Default  | Description                             |
| ------------------ | --------------------------------------------------------------------------------------------------- | -------- | --------------------------------------- |
| `options.resource` | `string`                                                                                            |          | Resource name for API data interactions |
| `options.action`   | `string`                                                                                            | required | Intended action on resource             |
| `options.params`   | `{ resource?: IResourceItem & { children?: ITreeResource[]; }; id?: BaseKey; [key: string]: any; }` |          | Parameters associated with the resource |

### Returns

| Field            | Type      | Description                                                                                                     |
| ---------------- | --------- | --------------------------------------------------------------------------------------------------------------- |
| `can`            | `boolean` | Whether Refine's access control allows it, false until it answers                                               |
| `allowed`        | `boolean` | False while the check loads, when access control refuses without a reason, or refuses with `hideIfUnauthorized` |
| `disabledReason` | `string`  | Access control's reason for refusing, for a block's `disabledReason`                                            |

<!-- api:end -->
