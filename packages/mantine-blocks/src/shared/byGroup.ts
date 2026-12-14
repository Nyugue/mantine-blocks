/** Items by their `group`, in the order each group first appears */
export function byGroup<Item extends { group?: string }>(items: Item[]) {
	const groups = new Map<string | undefined, Item[]>();

	for (const item of items) {
		groups.set(item.group, [...(groups.get(item.group) ?? []), item]);
	}

	return [...groups];
}
