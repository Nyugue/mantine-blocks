import { NavLink, SimpleGrid, Stack, Title } from "@mantine/core";
import { useInViewport } from "@mantine/hooks";
import { MetricCard, Panel, useBlocksSettings } from "mantine-blocks";
import { useCanAccessResources, useGetList, useGetResourceLabel, useResourceDefinitions, useTranslate } from "ra-core";
import { type ReactNode, use, useState } from "react";
import { DefinitionsContext, useResourceIcon } from "./defineResource";
import { useRecentRecords } from "./recent";
import { useCreatePath } from "./routes";

export function Home() {
	const translate = useTranslate();
	const resources = useResourceDefinitions();
	const { canAccess } = useCanAccessResources({ action: "list", resources: Object.keys(resources) });
	const recent = useRecentRecords();
	const getResourceLabel = useGetResourceLabel();
	const iconOf = useResourceIcon();
	const { linkComponent: Link } = useBlocksSettings();
	const definitions = use(DefinitionsContext);

	const listed = Object.values(resources).filter(({ name, hasList }) => hasList && canAccess?.[name]);
	const reachable = recent.filter((entry) => canAccess?.[entry.resource]);
	const groupOf = (name: string) => definitions.find((definition) => definition.name === name)?.group;
	const groups = [undefined, ...new Set(listed.flatMap(({ name }) => groupOf(name) ?? []))];

	return (
		<Stack>
			{reachable.length > 0 && (
				<Panel title={translate("mantine-admin-kit.home.recent", { _: "Recently opened" })} bodyPadding="xs">
					{reachable.map((entry) => (
						<NavLink
							key={entry.href}
							label={entry.label}
							description={getResourceLabel(entry.resource, 1)}
							leftSection={iconOf(entry.resource)}
							renderRoot={(root) => <Link {...root} href={entry.href} />}
						/>
					))}
				</Panel>
			)}
			{groups.map((group) => {
				const members = listed.filter(({ name }) => groupOf(name) === group);

				return (
					members.length > 0 && (
						<Stack key={group ?? ""} gap="xs">
							{group && (
								<Title order={2} size="h5">
									{translate(group, { _: group })}
								</Title>
							)}
							<SimpleGrid type="container" cols={{ base: 1, "30em": 2, "50em": 3, "70em": 4 }}>
								{members.map(({ name }) => (
									<ResourceCount key={name} resource={name} icon={iconOf(name)} />
								))}
							</SimpleGrid>
						</Stack>
					)
				);
			})}
		</Stack>
	);
}

function ResourceCount({ resource, icon }: { resource: string; icon: ReactNode }) {
	const [seen, setSeen] = useState(false);

	const getResourceLabel = useGetResourceLabel();
	const createPath = useCreatePath();

	// Counts only the cards scrolled into view, so a home with many resources doesn't ask for every count at once
	const { ref, inViewport } = useInViewport();

	if (inViewport && !seen) {
		setSeen(true);
	}

	const { total, isPending, error, refetch } = useGetList(
		resource,
		{ pagination: { page: 1, perPage: 1 } },
		{ enabled: seen },
	);

	return (
		<MetricCard
			ref={ref}
			label={getResourceLabel(resource, 2)}
			data={total}
			icon={icon}
			href={createPath({ resource, type: "list" })}
			loading={isPending}
			error={error}
			onRetry={() => refetch()}
		/>
	);
}
