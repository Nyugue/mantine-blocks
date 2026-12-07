import { useQuery } from "@tanstack/react-query";
import { readPath } from "../core/path.js";
import { findResource, matchesId, type RecordId, type ResourceDefinition, useResources } from "../shared/resources.js";
import { recordQuery, resourceKey } from "./resourceData.js";

export function titleOf(resource: ResourceDefinition | undefined, record: object | undefined) {
	const title = resource?.title === undefined ? undefined : readPath(record, resource.title);

	return (title != null && String(title)) || undefined;
}

export function useRecordTitle(resource: string | ResourceDefinition | undefined, id: RecordId | undefined) {
	const resources = useResources();

	const key = id === undefined ? "" : String(id);
	const definition =
		resource === undefined
			? resources.find((candidate) => matchesId(candidate, key))
			: findResource(resources, resource);

	const { data } = useQuery({
		...(definition && id !== undefined
			? recordQuery(definition, id)
			: { queryKey: [...resourceKey(), "record"], queryFn: () => null }),
		enabled: definition?.title !== undefined && id !== undefined,
	});

	return { resource: definition, record: data ?? undefined, label: titleOf(definition, data ?? undefined) ?? key };
}

export interface UseResourceRecordOptions {
	/** The name the resource is registered under */
	resource: string;
	/** The record's id. Without one, nothing loads. */
	id: RecordId | undefined;
	/** Passed to the resource's `data` after its own `params` */
	params?: Record<string, unknown>;
}

/** A record by its id, through its resource's `data.get`, kept fresh after the resource's actions */
export function useResourceRecord<Row>({ resource, id, params }: UseResourceRecordOptions) {
	const resources = useResources();
	const definition = findResource<Row>(resources, resource);

	const query = useQuery<Row>({
		...recordQuery(definition, id ?? "", params),
		enabled: id !== undefined,
	});

	return { record: query.data, query };
}
