type Leaf =
	| string
	| number
	| boolean
	| bigint
	| symbol
	| null
	| undefined
	| Date
	| readonly unknown[]
	| ((...args: never) => unknown);

type Shallower = [never, 0, 1, 2, 3];

/** The paths of a record's fields, such as `"customer.name"`, and any string for records without a known shape */
export type FieldPath<Row, Depth extends number = 4> = unknown extends Row
	? string
	: [Depth] extends [never]
		? never
		: Row extends Leaf
			? never
			: {
					[Key in keyof Row & string]: NonNullable<Row[Key]> extends Leaf
						? Key
						: Key | `${Key}.${FieldPath<NonNullable<Row[Key]>, Shallower[Depth]>}`;
				}[keyof Row & string];

export const readPath = (record: unknown, path: string) =>
	path.split(".").reduce<unknown>((value, key) => (value as Record<string, unknown> | undefined)?.[key], record);
