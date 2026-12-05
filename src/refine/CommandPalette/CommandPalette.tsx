import { pickDataProvider, useDataProvider, useGetToPath, useGo, useMeta, useResourceParams } from "@refinedev/core";
import {
	CommandPalette as BaseCommandPalette,
	type CalculatorVariable,
	type CommandPaletteProps,
} from "../../components/CommandPalette/CommandPalette";
import type { EntityOption } from "../../shared/entitySearch";
import { findResource, titleOf } from "../resourceRecord";

export type { CalculatorVariable, CommandPaletteProps };

const noRecords: EntityOption[] = [];

const pastedRecords = new WeakMap<EntityOption, string>();

export function CommandPalette({ search, onSelectRecord, ...others }: CommandPaletteProps) {
	"use memo";

	const { resources } = useResourceParams();
	const dataProvider = useDataProvider();
	const getMeta = useMeta();
	const getToPath = useGetToPath();
	const go = useGo();

	const opensIds = resources.some((resource) => resource.show && resource.meta?.idPrefix);

	const findPasted = async (query: string) => {
		const resource = /\s/.test(query) ? undefined : findResource(resources, undefined, query);
		const href = resource?.show ? getToPath({ resource, action: "show", meta: { id: query } }) : undefined;

		if (!resource || href === undefined) return noRecords;

		const { data } = await dataProvider(
			pickDataProvider(resource.identifier ?? resource.name, undefined, resources),
		).getOne({
			resource: resource.name,
			id: query,
			meta: getMeta({ resource }),
		});
		const record = {
			id: query,
			name: titleOf(resource, data) ?? query,
			description: resource.meta?.label,
			icon: resource.meta?.icon,
		};

		pastedRecords.set(record, href);

		return [record];
	};

	const searchWithIds = async (query: string) => {
		const [pasted, found] = await Promise.all([findPasted(query).catch(() => noRecords), search?.(query) ?? noRecords]);

		return [...pasted.filter(({ id }) => !found.some((record) => String(record.id) === id)), ...found];
	};

	const selectRecord = (record: EntityOption) => {
		const href = pastedRecords.get(record);

		if (href === undefined) onSelectRecord?.(record);
		else go({ to: href });
	};

	return (
		<BaseCommandPalette
			{...others}
			search={search || opensIds ? searchWithIds : undefined}
			onSelectRecord={selectRecord}
		/>
	);
}

CommandPalette.displayName = "mantine-blocks/refine/CommandPalette";
