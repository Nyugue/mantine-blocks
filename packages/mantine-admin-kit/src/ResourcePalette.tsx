import { CommandPalette, type CommandPaletteProps, type CommandPaletteRecord } from "mantine-blocks";
import {
	type ResourceDefinition as CoreResourceDefinition,
	type RaRecord,
	useCanAccessResources,
	useCreatePath,
	useDataProvider,
	useGetResourceLabel,
	useResourceDefinitions,
	useTranslate,
} from "ra-core";
import { use } from "react";
import { DefinitionsContext } from "./defineResource";
import { recordName } from "./record";

export type ResourcePaletteProps = Omit<CommandPaletteProps, "search">;

const perResource = 5;

const matchesId = (idPattern: string | RegExp | undefined, id: string) =>
	typeof idPattern === "string" ? id.startsWith(idPattern) : (idPattern?.test(id) ?? false);

export function ResourcePalette(props: ResourcePaletteProps) {
	const dataProvider = useDataProvider();
	const resources = useResourceDefinitions();
	const definitions = use(DefinitionsContext);
	const createPath = useCreatePath();
	const getResourceLabel = useGetResourceLabel();
	const translate = useTranslate();
	const names = Object.keys(resources);
	const { canAccess: canShow } = useCanAccessResources({ action: "show", resources: names });
	const { canAccess: canEdit } = useCanAccessResources({ action: "edit", resources: names });

	const opensShow = ({ name, hasShow }: CoreResourceDefinition) => hasShow && canShow?.[name];
	const opened = Object.values(resources).filter(
		(resource) => opensShow(resource) || (resource.hasEdit && canEdit?.[resource.name]),
	);

	const option = (resource: CoreResourceDefinition, record: RaRecord): CommandPaletteRecord => {
		const Icon = resource.icon;

		return {
			id: `${resource.name}:${record.id}`,
			name: recordName(resource, record),
			description: getResourceLabel(resource.name, 1),
			icon: Icon && <Icon size={18} />,
			href: createPath({ resource: resource.name, id: record.id, type: opensShow(resource) ? "show" : "edit" }),
		};
	};

	const search = async (query: string) => {
		const id = query.trim();
		const pasted = /\s/.test(id)
			? []
			: opened.filter(({ name }) =>
					matchesId(definitions.find((definition) => definition.name === name)?.idPattern, id),
				);

		const found = await Promise.all([
			...pasted.map((resource) =>
				dataProvider.getOne(resource.name, { id }).then(
					({ data }) => [option(resource, data)],
					() => [],
				),
			),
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

		return found.flat().filter((record, index, all) => all.findIndex(({ id }) => id === record.id) === index);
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
