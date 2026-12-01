import { createSerializer, parseAsString } from "nuqs";
import type { FilterState } from "../shared/filterScope";
import { cleared, filtersParser } from "./filterParams";

export function filtersHref(path: string, urlKey: string, { search, where }: Partial<FilterState>) {
	const serialize = createSerializer(
		{ where: filtersParser, search: parseAsString },
		{ urlKeys: { where: urlKey, search: `${urlKey}.search` } },
	);

	return serialize(path, { where: where ?? cleared, search: search || null });
}
