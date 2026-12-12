# FilePreview

<!-- description: Mantine's Lightbox for files: images with zoom, videos, PDFs in a frame, sounds with a player, and a download for the rest -->

```tsx
import { FilePreview } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from FilePreview.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                      | Default                      | Description                                                                                                          |
| ------------------ | ------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `downloadLabel`    | `string`                  | `"Download"`                 | Labels the toolbar's download and the button under a file with no preview                                            |
| `files`            | `PreviewedFile[]`         | required                     | Images and videos show as Lightbox shows them, PDFs in a frame, sounds with a player and other files with a download |
| `labels`           | `Partial<LightboxLabels>` | `DEFAULT_LABELS`             | Lightbox's own texts, such as its close, previous and next buttons                                                   |
| `openLabel`        | `string`                  | `"Open in a new tab"`        |                                                                                                                      |
| `unsupportedLabel` | `string`                  | `"This file has no preview"` | Shown for a file that is not an image, a PDF, a video or a sound                                                     |

<!-- props:end -->

## Styles API

| Selector      | Element                               |
| ------------- | ------------------------------------- |
| `header`      | The bar with the name and the buttons |
| `title`       | The file's name                       |
| `description` | Its size and position, under the name |
| `stage`       | The area that shows the file          |
| `image`       | An image                              |
| `frame`       | A PDF's frame                         |
| `video`       | A video                               |
| `step`        | The previous and next arrows          |

It also takes `Modal`'s selectors, such as `content` and `overlay`.
