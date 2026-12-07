# FilePreview

<!-- description: A modal that shows an image or a PDF, and offers any file as a download -->

```tsx
import { FilePreview } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from FilePreview.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                    | Default                      | Description                                                             |
| ------------------ | ----------------------- | ---------------------------- | ----------------------------------------------------------------------- |
| `closeLabel`       | `string`                | `"Close"`                    |                                                                         |
| `downloadLabel`    | `string`                | `"Download"`                 |                                                                         |
| `file`             | `PreviewedFile \| null` | required                     | The file to show. Without one, the modal is closed.                     |
| `nextLabel`        | `string`                | `"Next file"`                |                                                                         |
| `onNext`           | `() => void`            |                              | Shows an arrow to the file after, also reached with the right arrow key |
| `onPrevious`       | `() => void`            |                              | Shows an arrow to the file before, also reached with the left arrow key |
| `openLabel`        | `string`                | `"Open in a new tab"`        |                                                                         |
| `position`         | `React.ReactNode`       |                              | Under the name, such as "2 of 5"                                        |
| `previousLabel`    | `string`                | `"Previous file"`            |                                                                         |
| `unsupportedLabel` | `string`                | `"This file has no preview"` | Shown for a file that is not an image, a PDF, a video or a sound        |

<!-- props:end -->
