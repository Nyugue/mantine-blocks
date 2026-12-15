# SignInSplit

<!-- description: The layout of the sign-in pages: the card on one side and the app's own content, such as a testimonial or a screenshot, on the other -->

```tsx
import { SignInSplit } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SignInSplit.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop            | Type                | Default   | Description                                                                                                           |
| --------------- | ------------------- | --------- | --------------------------------------------------------------------------------------------------------------------- |
| `aside`         | `React.ReactNode`   |           | The app's own content beside the card, such as a testimonial, an image or a screenshot. It's hidden on small screens. |
| `asidePosition` | `"left" \| "right"` | `"right"` |                                                                                                                       |
| `children`      | `React.ReactNode`   | required  | The card, such as a `SignInCard`, centred on its side                                                                 |
| `footer`        | `React.ReactNode`   |           | Under the card, such as links to the terms and the privacy policy                                                     |
| `logo`          | `React.ReactNode`   |           | The app's logo, above the card                                                                                        |

<!-- props:end -->

## Styles API

| Selector  | Element                                                   |
| --------- | --------------------------------------------------------- |
| `root`    | The page, as tall as the window                           |
| `main`    | The card's side, a `main` element                         |
| `logo`    | The logo, above the card                                  |
| `content` | The card, centred                                         |
| `footer`  | Under the card                                            |
| `aside`   | The app's own content, an `aside` hidden on small screens |
