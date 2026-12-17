import { usePreference } from "mantine-blocks";
import { type RaRecord, useGetRecordRepresentation, useGetResourceLabel, useResourceDefinition } from "ra-core";
import { useEffect } from "react";
import { useCreatePath } from "./routes";

export interface RecentRecord {
	resource: string;
	label: string;
	href: string;
}

const recentKey = "mantine-admin-kit.recent";
const noRecent: RecentRecord[] = [];
const kept = 8;

export function useRecentRecords() {
	const [recent] = usePreference<RecentRecord[]>(recentKey, noRecent);

	return recent;
}

/** The record's page, its record page if it has one, else its edit page, named for a list, and remembered among the recent records */
export function useRecordPage(resource: string, record: RaRecord | undefined) {
	const getRecordRepresentation = useGetRecordRepresentation(resource);
	const getResourceLabel = useGetResourceLabel();
	const createPath = useCreatePath();
	const { hasShow } = useResourceDefinition({ resource });
	const [, setRecent] = usePreference<RecentRecord[]>(recentKey, noRecent);

	const representation = record && getRecordRepresentation(record);
	const label =
		typeof representation === "string" || typeof representation === "number"
			? String(representation)
			: `${getResourceLabel(resource, 1)} #${record?.id}`;
	const href = record && createPath({ resource, id: record.id, type: hasShow ? "show" : "edit" });

	useEffect(() => {
		if (href === undefined) {
			return;
		}

		setRecent((current) =>
			[{ resource, label, href }, ...current.filter((entry) => entry.href !== href)].slice(0, kept),
		);
	}, [resource, label, href, setRecent]);

	return href === undefined ? undefined : { label, href };
}
