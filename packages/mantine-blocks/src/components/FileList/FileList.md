# FileList

<!-- description: A record's files, each with a preview and a download, and a button to add more -->

```tsx
import { FileList } from "mantine-blocks";
```

## Usage

`onUpload` lets files be dropped on the list and adds a button, and `onRemove` the remove buttons. Without them, the list only shows the files.

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from FileList.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop            | Type                              | Default                               | Description                                                                                                                      |
| --------------- | --------------------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `accept`        | `string`                          |                                       | MIME types the list takes, such as "application/pdf,image/*"                                                                     |
| `downloadLabel` | `string`                          | `"Download"`                          |                                                                                                                                  |
| `emptyLabel`    | `string`                          | `"No files yet"`                      |                                                                                                                                  |
| `errorMessage`  | `React.ReactNode`                 | `"That didn't work. Try again."`      | Shown when an upload or a removal throws something other than an `Error`                                                         |
| `files`         | `FileListItem[]`                  | required                              |                                                                                                                                  |
| `loadingLabel`  | `string`                          | `"Loading"`                           |                                                                                                                                  |
| `loadMoreLabel` | `string`                          | `"Load more"`                         | Shows the next files of a long list, which also come as its end scrolls into view                                                |
| `maxSize`       | `number`                          |                                       | Largest file the list takes, in bytes                                                                                            |
| `multiple`      | `boolean`                         | `true`                                | Lets the list take several files at once                                                                                         |
| `onRemove`      | `(file: FileListItem) => unknown` |                                       | Shows a remove button on each file, pending while this runs                                                                      |
| `onUpload`      | `(files: File[]) => unknown`      |                                       | Lets files be dropped anywhere on the list and shows a button that picks them, pending while this runs. Throw to show the error. |
| `rejectLabel`   | `(names: string) => string`       | `` (names) => `Can't add ${names}` `` | For files the list refused, by type or size                                                                                      |
| `removeLabel`   | `(name: string) => string`        | `` (name) => `Remove ${name}` ``      |                                                                                                                                  |
| `uploadLabel`   | `string`                          | `"Add files"`                         |                                                                                                                                  |

<!-- props:end -->

## Styles API

| Selector | Element                                    |
| -------- | ------------------------------------------ |
| `root`   | The list, or the drop zone with `onUpload` |
| `files`  | The grid of files                          |
| `file`   | A file's row                               |
| `meta`   | A file's size and date                     |
