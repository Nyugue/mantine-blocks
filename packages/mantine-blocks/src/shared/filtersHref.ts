import { createSerializer, parseAsString } from "nuqs";
import { cleared, filtersParser } from "./filterParams";
import type { FilterState } from "./filterScope";

export function filtersHref(path: string, urlKey: string, { search, where }: Partial<FilterState>) {
	const serialize = createSerializer(
		{ where: filtersParser, search: parseAsString },
		{ urlKeys: { where: urlKey, search: `${urlKey}.search` } },
	);

	return serialize(path, { where: where ?? cleared, search: search || null });
}
