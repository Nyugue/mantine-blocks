import { useQueryClient } from "@tanstack/react-query";
import { use, useState } from "react";
import {
	CommandPalette,
	type CommandPaletteProps,
	type CommandPaletteRecord,
} from "../../components/CommandPalette/CommandPalette";
import { ConfirmAction } from "../../components/ConfirmAction/ConfirmAction";
import type { PageAction } from "../../components/PageHeader/PageHeader";
import { AccessContext } from "../../shared/access";
import { matchesId, type ResourceDefinition, useResources } from "../../shared/resources";
import { useNotify } from "../../shared/stores";
import { actionsOf } from "../resourceActions";
import { useRefetch, useResourceLoader } from "../resourceData";
import { titleOf } from "../resourceRecord";
import { accessOf, accessQuery } from "../useAccess";

export type ResourcePaletteProps = CommandPaletteProps;

type Command = Extract<PageAction, { href?: never }>;

const noRecords: CommandPaletteRecord[] = [];

export function ResourcePalette({ search, onSelectRecord, ...others }: ResourcePaletteProps) {
	"use memo";

	const resources = useResources();
	const load = useResourceLoader();
	const refetch = useRefetch();
	const queryClient = useQueryClient();
	const can = use(AccessContext);
	const notify = useNotify();
	const [commands, setCommands] = useState<Record<string, Command & { consequence: string }>>({});
	const [asking, setAsking] = useState<{ id: string; opened: boolean }>();

	const opensIds = resources.some((resource) => resource.show && resource.idPattern);

	const findIn = async (resource: ResourceDefinition, id: string) => {
		const data = await load.record(resource, id);
		const name = titleOf(resource, data) ?? id;
		const names = Object.keys(resource.actions ?? {});
		const answers = await Promise.all(
			names.map((action) =>
				can ? queryClient.fetchQuery(accessQuery(can, { resource: resource.name, action, record: data })) : true,
			),
		);
		const actions = actionsOf(
			resource,
			names,
			data,
			refetch,
			(action) => accessOf(can !== undefined, answers[names.indexOf(action)]),
			notify,
		).filter((action) => !action.disabledReason);

		return {
			records: [
				{ id, name, description: resource.label, icon: resource.icon, href: resource.show?.(id, data) },
				...actions.map(
					(action): CommandPaletteRecord => ({
						id: `${id} ${action.id}`,
						name: action.label,
						description: name,
						icon: action.icon ?? resource.icon,
						href: action.href,
					}),
				),
			],
			commands: actions.flatMap((action) =>
				action.href === undefined ? [[`${id} ${action.id}`, { ...action, consequence: name }] as const] : [],
			),
		};
	};

	const findPasted = async (query: string) => {
		if (/\s/.test(query)) return noRecords;

		const matching = resources.filter((resource) => resource.show && matchesId(resource, query));
		const found = await Promise.all(matching.map((resource) => findIn(resource, query).catch(() => undefined)));

		setCommands(Object.fromEntries(found.flatMap((result) => result?.commands ?? [])));

		return found.flatMap((result) => result?.records ?? []);
	};

	const searchWithIds = async (query: string) => {
		const [pasted, found] = await Promise.all([findPasted(query), search?.(query) ?? noRecords]);

		const ids = new Set(pasted.map(({ id }) => id));

		return [
			...pasted.map((record) => found.find(({ id }) => String(id) === record.id) ?? record),
			...found.filter(({ id }) => !ids.has(String(id))),
		];
	};

	const command = asking && commands[asking.id];

	return (
		<>
			<CommandPalette
				{...others}
				search={search || opensIds ? searchWithIds : undefined}
				onSelectRecord={(record) =>
					record.id in commands ? setAsking({ id: record.id, opened: true }) : onSelectRecord?.(record)
				}
			/>
			{asking && command && (
				<ConfirmAction
					key={asking.id}
					opened={asking.opened}
					onClose={() => setAsking({ ...asking, opened: false })}
					label={command.label}
					consequence={command.confirm ?? command.consequence}
					fields={command.fields}
					schema={command.schema}
					defaultValues={command.defaultValues}
					tone={command.tone}
					onConfirm={async ({ values }) => {
						await command.run(values);
					}}
				/>
			)}
		</>
	);
}

ResourcePalette.displayName = "mantine-blocks/ResourcePalette";
