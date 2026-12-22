# CommentsThread

<!-- description: A record's comments with a form to add one, @mentions, and edit and delete on the user's own -->

```tsx
import { CommentsThread } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from CommentsThread.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop            | Type                                                              | Default                          | Description                                                                                                                                                  |
| --------------- | ----------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `actionsLabel`  | `string`                                                          | `"Comment actions"`              | Accessible name of the menu on the user's own comments                                                                                                       |
| `cancelLabel`   | `string`                                                          | `"Cancel"`                       |                                                                                                                                                              |
| `comments`      | `ThreadComment[]`                                                 | required                         | Oldest first                                                                                                                                                 |
| `currentUser`   | `ThreadUser`                                                      |                                  | Their own comments get the edit and delete actions                                                                                                           |
| `deleteLabel`   | `string`                                                          | `"Delete comment"`               | Menu item, then title of the confirmation                                                                                                                    |
| `editedLabel`   | `string`                                                          | `"edited"`                       | After the time of an edited comment                                                                                                                          |
| `editLabel`     | `string`                                                          | `"Edit comment"`                 |                                                                                                                                                              |
| `errorMessage`  | `React.ReactNode`                                                 | `"That didn't work. Try again."` | Shown when a callback throws something other than an Error                                                                                                   |
| `hasMore`       | `boolean`                                                         |                                  | Earlier comments come before these                                                                                                                           |
| `loadingLabel`  | `string`                                                          | `"Loading"`                      |                                                                                                                                                              |
| `loadMoreLabel` | `string`                                                          | `"Load earlier"`                 |                                                                                                                                                              |
| `mentionSearch` | `(query: string) => ThreadUser[] \| Promise<ThreadUser[]>`        |                                  | Finds people to mention after `@`, usually through your API                                                                                                  |
| `onDelete`      | `(id: string \| number) => unknown`                               |                                  | Deletes a comment once confirmed, and may be async                                                                                                           |
| `onEdit`        | `(id: string \| number, comment: CommentDraft) => unknown`        |                                  | Saves an edited comment, and may be async like `onSubmit`                                                                                                    |
| `onLoadMore`    | `() => unknown`                                                   |                                  | Loads the earlier comments from the button at the top of the thread, since a thread is read from its end. It may be async, and shows the error if it throws. |
| `onSubmit`      | `(comment: CommentDraft) => unknown`                              | required                         | Adds a comment. It may be async: the form stays pending, clears when it's done and shows the error if it throws.                                             |
| `placeholder`   | `string`                                                          | `"Leave a comment"`              | Placeholder and accessible name of the new comment                                                                                                           |
| `renderComment` | `(comment: ThreadComment, state: { own: boolean; }) => ReactNode` |                                  | Draws a comment's body under its author and time, such as with attachments or your own markup                                                                |
| `saveLabel`     | `string`                                                          | `"Save"`                         |                                                                                                                                                              |
| `submitLabel`   | `string`                                                          | `"Comment"`                      |                                                                                                                                                              |

<!-- props:end -->

## Styles API

| Selector  | Element                                   |
| --------- | ----------------------------------------- |
| `root`    | The thread                                |
| `item`    | A comment                                 |
| `content` | The header and the body beside the avatar |
| `header`  | The author, the time and the menu         |
| `author`  | The author's name                         |
| `body`    | The comment's text                        |
| `mention` | A mention in the text                     |
| `form`    | The form of a new or edited comment       |
