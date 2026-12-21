import { useQueryClient } from "@tanstack/react-query";
import { CommandPalette, type CommandPaletteProps, type CommandPaletteRecord } from "mantine-blocks";
import {
	type ResourceDefinition as CoreResourceDefinition,
	type RaRecord,
	useCanAccessCallback,
	useDataProvider,
	useGetResourceLabel,
	useResourceDefinitions,
	useTranslate,
} from "ra-core";
import { use } from "react";
import { DefinitionsContext, useResourceIcon } from "./defineResource";
import { recordName } from "./record";
import { useCreatePath } from "./routes";

export type ResourcePaletteProps = Omit<CommandPaletteProps, "search"> & {
	/** Finds the records a search without spaces stands for as an id, each with its resource, such as through an endpoint that knows every id @default `getOne` on each resource whose `idPattern` the id matches */
	resolveId?: (id: string) => Promise<{ resource: string; record: RaRecord }[]>;
};

const perResource = 5;

type Opened = CoreResourceDefinition & { page: "show" | "edit" };

const matchesId = (idPattern: string | RegExp | undefined, id: string) =>
	typeof idPattern === "string" ? id.startsWith(idPattern) : (idPattern?.test(id) ?? false);

export function ResourcePalette({ resolveId, ...props }: ResourcePaletteProps) {
	const dataProvider = useDataProvider();
	const resources = useResourceDefinitions();
	const definitions = use(DefinitionsContext);
	const iconOf = useResourceIcon();
	const createPath = useCreatePath();
	const getResourceLabel = useGetResourceLabel();
	const translate = useTranslate();
	const canAccess = useCanAccessCallback();
	const queryClient = useQueryClient();

	const allows = (action: string, resource: string) =>
		queryClient
			.ensureQueryData({
				queryKey: ["auth", "canAccess", { action, resource }],
				queryFn: () => canAccess({ action, resource }),
			})
			.catch(() => false);

	const opening = async (resource: CoreResourceDefinition): Promise<Opened[]> => {
		const [canShow, canEdit] = await Promise.all([
			resource.hasShow && allows("show", resource.name),
			resource.hasEdit && allows("edit", resource.name),
		]);

		if (canShow) {
			return [{ ...resource, page: "show" }];
		}

		if (canEdit) {
			return [{ ...resource, page: "edit" }];
		}

		return [];
	};

	const option = (resource: Opened, record: RaRecord): CommandPaletteRecord => ({
		id: `${resource.name}:${record.id}`,
		name: recordName(resource, record),
		description: getResourceLabel(resource.name, 1),
		icon: iconOf(resource.name),
		href: createPath({ resource: resource.name, id: record.id, type: resource.page }),
	});

	const pastedIn = async (id: string, opened: Opened[]) => {
		if (/\s/.test(id)) {
			return [];
		}

		if (resolveId) {
			const resolved = await resolveId(id).catch(() => []);

			return resolved.flatMap(({ resource, record }) => {
				const at = opened.find(({ name }) => name === resource);

				return at ? [option(at, record)] : [];
			});
		}

		const matching = opened.filter(({ name }) =>
			matchesId(definitions.find((definition) => definition.name === name)?.idPattern, id),
		);
		const records = await Promise.all(
			matching.map((resource) =>
				dataProvider.getOne(resource.name, { id }).then(
					({ data }) => [option(resource, data)],
					() => [],
				),
			),
		);

		return records.flat();
	};

	const search = async (query: string) => {
		const opened = (await Promise.all(Object.values(resources).map(opening))).flat();
		const wanted = query.trim().toLocaleLowerCase();
		const rank = ({ name }: CommandPaletteRecord) => {
			const named = name.toLocaleLowerCase();

			if (named === wanted) {
				return 0;
			}

			return named.startsWith(wanted) ? 1 : 2;
		};

		const [pasted, ...listed] = await Promise.all([
			pastedIn(query.trim(), opened),
			...opened.map((resource) =>
				dataProvider
					.getList(resource.name, {
						filter: { q: query },
						pagination: { page: 1, perPage: perResource },
						sort: { field: "id", order: "ASC" },
					})
					.then(
						({ data }) => data.map((record) => option(resource, record)),
						() => [],
					),
			),
		]);

		return [...pasted, ...listed.flat().toSorted((a, b) => rank(a) - rank(b))].filter(
			(record, index, all) => all.findIndex(({ id }) => id === record.id) === index,
		);
	};

	return (
		<CommandPalette
			placeholder={translate("mantine-admin-kit.palette.search", { _: "Search or run a command" })}
			navigationLabel={translate("mantine-admin-kit.palette.go_to", { _: "Go to" })}
			recordsLabel={translate("mantine-admin-kit.palette.records", { _: "Records" })}
			searchingLabel={translate("ra.page.loading")}
			nothingFoundLabel={(query) =>
				translate("mantine-admin-kit.palette.nothing_found", { query, _: 'Nothing matches "%{query}"' })
			}
			{...props}
			search={search}
		/>
	);
}
