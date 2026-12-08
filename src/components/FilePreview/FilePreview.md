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

| Prop               | Type                                | Default                                                                                                   | Description                                                             |
| ------------------ | ----------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `closeLabel`       | `string`                            | `"Close"`                                                                                                 |                                                                         |
| `downloadLabel`    | `string`                            | `"Download"`                                                                                              |                                                                         |
| `failedLabel`      | `string`                            | `"This file didn't load"`                                                                                 | Shown when the file doesn't load, such as from a link that expired      |
| `file`             | `PreviewedFile \| null`             | required                                                                                                  | The file to show. Without one, the modal is closed.                     |
| `nextLabel`        | `string`                            | `"Next file"`                                                                                             |                                                                         |
| `onNext`           | `() => void`                        |                                                                                                           | Shows an arrow to the file after, also reached with the right arrow key |
| `onPrevious`       | `() => void`                        |                                                                                                           | Shows an arrow to the file before, also reached with the left arrow key |
| `openLabel`        | `string`                            | `"Open in a new tab"`                                                                                     |                                                                         |
| `position`         | `{ index: number; total: number; }` |                                                                                                           | Where the file sits among its siblings, from 0, shown under the name    |
| `positionLabel`    | `PositionLabel`                     | `` (position, total, formattedPosition, formattedTotal) => `${formattedPosition} of ${formattedTotal}` `` |                                                                         |
| `previousLabel`    | `string`                            | `"Previous file"`                                                                                         |                                                                         |
| `unsupportedLabel` | `string`                            | `"This file has no preview"`                                                                              | Shown for a file that is not an image, a PDF, a video or a sound        |

<!-- props:end -->
