import { NavLink, SimpleGrid, Stack } from "@mantine/core";
import { MetricCard, PageHeader, Panel, useBlocksSettings } from "mantine-blocks";
import { useCanAccessResources, useGetList, useGetResourceLabel, useResourceDefinitions, useTranslate } from "ra-core";
import type { ReactNode } from "react";
import { useResourceIcon } from "./defineResource";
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

	const listed = Object.values(resources).filter(({ name, hasList }) => hasList && canAccess?.[name]);
	const reachable = recent.filter((entry) => canAccess?.[entry.resource]);

	return (
		<Stack>
			<PageHeader title={translate("mantine-admin-kit.page.home", { _: "Home" })} />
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
			<SimpleGrid cols={{ base: 1, xs: 2, md: 3 }}>
				{listed.map(({ name }) => (
					<ResourceCount key={name} resource={name} icon={iconOf(name)} />
				))}
			</SimpleGrid>
		</Stack>
	);
}

function ResourceCount({ resource, icon }: { resource: string; icon: ReactNode }) {
	const getResourceLabel = useGetResourceLabel();
	const createPath = useCreatePath();
	const { total, isPending, error, refetch } = useGetList(resource, { pagination: { page: 1, perPage: 1 } });

	return (
		<MetricCard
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
