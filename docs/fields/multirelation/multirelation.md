# Relation to many

<!-- description: Several records' ids: shown by their names, searched in filters and forms -->

A `multirelation` field holds a list of other records' ids. Its `options` list the records.

```tsx
const fields = [{ name: "reviewerIds", label: "Reviewers", type: "multirelation", options: members, filterable: true }];
```

## Display

Each record's label, from its `options`.

<!-- demo:display -->

## Filter

`RelationFilter`, as for a `relation`.

```tsx
import { RelationFilter } from "mantine-blocks";
```

<!-- demo:RelationFilter/usage -->

## Input

`EntityMultiSelect`, searching its `options`.

<!-- demo:input -->
