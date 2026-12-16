# PictureInput

<!-- description: An avatar or logo with buttons to upload, crop and remove it -->

```tsx
import { PictureInput } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from PictureInput.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                                     | Default                             | Description                                                                                                                                                                                                                 |
| ----------------- | ---------------------------------------- | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `accept`          | `string`                                 | `"image/png,image/jpeg,image/webp"` | File types the picker offers                                                                                                                                                                                                |
| `cancelLabel`     | `string`                                 | `"Cancel"`                          |                                                                                                                                                                                                                             |
| `closeLabel`      | `string`                                 | `"Close"`                           | Accessible name of the dialog's close button                                                                                                                                                                                |
| `cropShape`       | `"circle" \| "rect"`                     | `"rect"`                            | Shape of the crop area and of the avatar                                                                                                                                                                                    |
| `cropTitle`       | `React.ReactNode`                        | `"Crop the picture"`                | Title of the cropper's dialog                                                                                                                                                                                               |
| `disabled`        | `boolean`                                |                                     |                                                                                                                                                                                                                             |
| `editLabel`       | `string`                                 | `"Change the picture"`              | Names the pen button once there is a picture                                                                                                                                                                                |
| `errorMessage`    | `React.ReactNode`                        | `"That didn't work. Try again."`    | Shown when `onChange` throws something other than an Error                                                                                                                                                                  |
| `maxFileSize`     | `number`                                 |                                     | Largest file accepted, in bytes                                                                                                                                                                                             |
| `name`            | `string`                                 |                                     | Gives the initials shown without a picture, and the picture's alt                                                                                                                                                           |
| `onChange`        | `(file: File \| null) => unknown`        |                                     | Adds a pen button on the avatar, which picks a file, or opens a menu to replace or remove the picture once there is one. Gets the file to upload, or `null` to remove the picture, and the button is pending while it runs. |
| `radius`          | `MantineRadius \| number`                |                                     | Radius of the avatar, in place of the one its `cropShape` gives                                                                                                                                                             |
| `removeLabel`     | `string`                                 | `"Remove"`                          |                                                                                                                                                                                                                             |
| `saveLabel`       | `string`                                 | `"Save"`                            |                                                                                                                                                                                                                             |
| `size`            | `number \| MantineSize \| (string & {})` | `"xl"`                              | Size of the avatar                                                                                                                                                                                                          |
| `src`             | `string \| null`                         |                                     | The current picture                                                                                                                                                                                                         |
| `tooLargeMessage` | `React.ReactNode`                        | `"That picture is too large."`      | Shown when the picked file is over `maxFileSize`                                                                                                                                                                            |
| `uploadLabel`     | `string`                                 | `"Upload a picture"`                | Names the pen button without a picture, and the menu's first item                                                                                                                                                           |
| `withCrop`        | `boolean`                                | `true`                              | Opens the picked file in a cropper, which hands over a square picture                                                                                                                                                       |
| `zoomLabel`       | `string`                                 | `"Zoom"`                            | Accessible name of the cropper's zoom slider                                                                                                                                                                                |

<!-- props:end -->
