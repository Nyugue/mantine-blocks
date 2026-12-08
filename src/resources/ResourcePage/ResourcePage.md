# ResourcePage

<!-- description: A record's page from its resource: it loads the record, shows the error or that there's none, and heads your content with the title, status badge, id and actions the definition gives -->

```tsx
import { ResourcePage } from "mantine-blocks";
```

## Usage

The header comes from the resource: its `title` field, its `status` field as a badge, the id to copy, and its `actions`, all of them or those `actions` names. An action with `fields` opens its form. Children are the page, or a function of the record, and a `RecordDetails` inside shows the record's fields by name.

<!-- demo:usage -->

## useResourceRecord and useResourceActions

The hooks behind it serve a page of your own: one loads the record through `data.get`, the other gives a `PageHeader` the record's actions.

```tsx
import { PageHeader, useResourceActions, useResourceRecord } from "mantine-blocks";

function CustomerHeader({ id }: { id: string }) {
	const { record } = useResourceRecord<Customer>({ resource: "customers", id });
	const actions = useResourceActions({ resource: "customers", record, actions: ["edit", "cancel"] });

	return <PageHeader title={record?.name} actions={actions} />;
}
```

## Props

<!-- props:start -->

<!-- Generated from ResourcePage.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                        | Default              | Description                                                                                                                                       |
| ---------------- | ------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actions`        | `string[]`                                  | `all of them`        | Which of the resource's `actions` the header shows, in order, the last one as the main button                                                     |
| `breadcrumbs`    | `PageBreadcrumb[]`                          |                      | Above the title                                                                                                                                   |
| `children`       | `ReactNode \| ((record: Row) => ReactNode)` |                      | The page under its header, or a function of the record. A `RecordDetails` inside shows this record's fields by name.                              |
| `description`    | `(record: Row) => ReactNode`                |                      | Under the title, such as dates                                                                                                                    |
| `errorTitle`     | `React.ReactNode`                           | `"This didn't load"` |                                                                                                                                                   |
| `headerChildren` | `React.ReactNode`                           |                      | Before the header's main action, such as the trigger of a dialog                                                                                  |
| `id`             | `RecordId`                                  | required             | The record's id, loaded through the resource's `data.get`                                                                                         |
| `params`         | `Record<string, unknown>`                   |                      | Passed to the resource's `data` after its own `params`, such as the branch to load the record from                                                |
| `resource`       | `string`                                    | required             | The name the resource is registered under. Its `title` field names the page, its `status` field is the badge, and its `actions` are the header's. |
| `retryLabel`     | `string`                                    | `"Retry"`            |                                                                                                                                                   |
| `title`          | `(record: Row) => ReactNode`                |                      | Replaces the record's title                                                                                                                       |

<!-- props:end -->

## API

<!-- api:useResourceRecord:start -->

<!-- Generated from resourceRecord.ts by scripts/docgen.mjs: edit the JSDoc, not this table -->

### useResourceRecord

#### Parameters

| Parameter          | Type                      | Default  | Description                                            |
| ------------------ | ------------------------- | -------- | ------------------------------------------------------ |
| `options.resource` | `string`                  | required | The name the resource is registered under              |
| `options.id`       | `RecordId \| undefined`   | required | The record's id. Without one, nothing loads.           |
| `options.params`   | `Record<string, unknown>` |          | Passed to the resource's `data` after its own `params` |

#### Returns

| Field    | Type                         | Description |
| -------- | ---------------------------- | ----------- |
| `record` | `Row \| undefined`           |             |
| `query`  | `UseQueryResult<Row, Error>` |             |

<!-- api:useResourceRecord:end -->

<!-- api:useResourceActions:start -->

<!-- Generated from resourceActions.ts by scripts/docgen.mjs: edit the JSDoc, not this table -->

### useResourceActions

#### Parameters

| Parameter          | Type               | Default       | Description                                                                 |
| ------------------ | ------------------ | ------------- | --------------------------------------------------------------------------- |
| `options.resource` | `string`           | required      | The name the resource is registered under                                   |
| `options.record`   | `Row \| undefined` | required      | The record they act on. Without it, such as while it loads, there are none. |
| `options.actions`  | `string[]`         | `all of them` | Which of the resource's `actions`, in order                                 |

#### Returns

| Field                  | Type                                | Description                                                                                                                                                                                                                                 |
| ---------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `length`               | `number`                            | Gets or sets the length of the array. This is a number one higher than the highest index in the array.                                                                                                                                      |
| `toString`             | `string`                            | Returns a string representation of an array.                                                                                                                                                                                                |
| `toLocaleString`       | `string`                            | Returns a string representation of an array. The elements are converted to string using their toLocaleString methods.                                                                                                                       |
| `pop`                  | `T \| undefined`                    | Removes the last element from an array and returns it. If the array is empty, undefined is returned and the array is not modified.                                                                                                          |
| `push`                 | `number`                            | Appends new elements to the end of an array, and returns the new length of the array.                                                                                                                                                       |
| `concat`               | `T[]`                               | Combines two or more arrays. This method returns a new array without modifying any existing arrays.                                                                                                                                         |
| `join`                 | `string`                            | Adds all the elements of an array into a string, separated by the specified separator string.                                                                                                                                               |
| `reverse`              | `T[]`                               | Reverses the elements in an array in place. This method mutates the array and returns a reference to the same array.                                                                                                                        |
| `shift`                | `T \| undefined`                    | Removes the first element from an array and returns it. If the array is empty, undefined is returned and the array is not modified.                                                                                                         |
| `slice`                | `T[]`                               | Returns a copy of a section of an array. For both start and end, a negative index can be used to indicate an offset from the end of the array. For example, -2 refers to the second to last element of the array.                           |
| `sort`                 | `this`                              | Sorts an array in place. This method mutates the array and returns a reference to the same array.                                                                                                                                           |
| `splice`               | `T[]`                               | Removes elements from an array and, if necessary, inserts new elements in their place, returning the deleted elements.                                                                                                                      |
| `unshift`              | `number`                            | Inserts new elements at the start of an array, and returns the new length of the array.                                                                                                                                                     |
| `indexOf`              | `number`                            | Returns the index of the first occurrence of a value in an array, or -1 if it is not present.                                                                                                                                               |
| `lastIndexOf`          | `number`                            | Returns the index of the last occurrence of a specified value in an array, or -1 if it is not present.                                                                                                                                      |
| `every`                | `this is S[]`                       | Determines whether all the members of an array satisfy the specified test.                                                                                                                                                                  |
| `some`                 | `boolean`                           | Determines whether the specified callback function returns true for any element of an array.                                                                                                                                                |
| `forEach`              | `void`                              | Performs the specified action for each element in an array.                                                                                                                                                                                 |
| `map`                  | `U[]`                               | Calls a defined callback function on each element of an array, and returns an array that contains the results.                                                                                                                              |
| `filter`               | `S[]`                               | Returns the elements of an array that meet the condition specified in a callback function.                                                                                                                                                  |
| `reduce`               | `T`                                 | Calls the specified callback function for all the elements in an array. The return value of the callback function is the accumulated result, and is provided as an argument in the next call to the callback function.                      |
| `reduceRight`          | `T`                                 | Calls the specified callback function for all the elements in an array, in descending order. The return value of the callback function is the accumulated result, and is provided as an argument in the next call to the callback function. |
| `find`                 | `S \| undefined`                    | Returns the value of the first element in the array where predicate is true, and undefined otherwise.                                                                                                                                       |
| `findIndex`            | `number`                            | Returns the index of the first element in the array where predicate is true, and -1 otherwise.                                                                                                                                              |
| `fill`                 | `this`                              | Changes all array elements from `start` to `end` index to a static `value` and returns the modified array                                                                                                                                   |
| `copyWithin`           | `this`                              | Returns the this object after copying a section of the array identified by start and end to the same array starting at position target                                                                                                      |
| `entries`              | `ArrayIterator<[number, T]>`        | Returns an iterable of key, value pairs for every entry in the array                                                                                                                                                                        |
| `keys`                 | `ArrayIterator<number>`             | Returns an iterable of keys in the array                                                                                                                                                                                                    |
| `values`               | `ArrayIterator<T>`                  | Returns an iterable of values in the array                                                                                                                                                                                                  |
| `includes`             | `boolean`                           | Determines whether an array includes a certain element, returning true or false as appropriate.                                                                                                                                             |
| `flatMap`              | `U[]`                               | Calls a defined callback function on each element of an array. Then, flattens the result into a new array. This is identical to a map followed by flat with depth 1.                                                                        |
| `flat`                 | `FlatArray<A, D>[]`                 | Returns a new array with all sub-array elements concatenated into it recursively up to the specified depth.                                                                                                                                 |
| `at`                   | `T \| undefined`                    | Returns the item located at the specified index.                                                                                                                                                                                            |
| `findLast`             | `S \| undefined`                    | Returns the value of the last element in the array where predicate is true, and undefined otherwise.                                                                                                                                        |
| `findLastIndex`        | `number`                            | Returns the index of the last element in the array where predicate is true, and -1 otherwise.                                                                                                                                               |
| `toReversed`           | `T[]`                               | Returns a copy of an array with its elements reversed.                                                                                                                                                                                      |
| `toSorted`             | `T[]`                               | Returns a copy of an array with its elements sorted.                                                                                                                                                                                        |
| `toSpliced`            | `T[]`                               | Copies an array and removes elements and, if necessary, inserts new elements in their place. Returns the copied array. Copies an array and removes elements while returning the remaining elements.                                         |
| `with`                 | `T[]`                               | Copies an array, then overwrites the value at the provided index with the given value. If the index is negative, then it replaces from the end of the array.                                                                                |
| `__@iterator@18249`    | `ArrayIterator<T>`                  | Iterator                                                                                                                                                                                                                                    |
| `__@unscopables@18252` | `{ [K in keyof any[]]?: boolean; }` | Is an object whose properties have the value 'true' when they will be absent when used in a 'with' statement.                                                                                                                               |

<!-- api:useResourceActions:end -->
