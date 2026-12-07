import { useQuery } from "@tanstack/react-query";
import { type ResourceListRequest, useResourceDefinition } from "../shared/resources.js";
import { useFormatSettings } from "../theme/BlocksProvider.js";
import { listQuery } from "./resourceData.js";

export interface UseResourceListOptions extends Omit<ResourceListRequest, "signal"> {
	/** The name the resource is registered under */
	resource: string;
	/** Set to false to wait, such as for an id that isn't known yet @default true */
	enabled?: boolean;
}

// biome-ignore lint/suspicious/noExplicitAny: an empty list of any resource
const noRecords: any[] = [];

/** A resource's records outside a table: those that match `where`, sorted and paged as asked, or all of them */
// biome-ignore lint/suspicious/noExplicitAny: a row of any resource
export function useResourceList<Row = any>({ resource, enabled, ...request }: UseResourceListOptions) {
	const definition = useResourceDefinition<Row>(resource);
	const [{ timeZone }] = useFormatSettings();
	const query = useQuery({ ...listQuery(definition, request, timeZone), enabled });

	return { records: query.data?.records ?? (noRecords as Row[]), total: query.data?.total, query };
}
