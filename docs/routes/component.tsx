import { Anchor, Center, EmptyState, Stack, Tabs, Text, Title } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import { Link, Navigate } from "react-router";
import { findPage, movedTo, pageContent } from "../pages";
import { renderBlock } from "../renderBlock";
import { TableOfContents } from "../TableOfContents";
import type { Route } from "./+types/component";
import classes from "./component.module.css";

const pathOf = ({ entry, name }: Route.ComponentProps["params"]) => (entry ? `/${entry}/${name}` : `/${name}`);

export function meta({ params }: Route.MetaArgs) {
	const page = findPage(pathOf(params));
	const moved = movedTo(pathOf(params));

	if (!page && moved) {
		return [
			{ title: `${moved.slice(1).split("#")[0]} | Mantine blocks` },
			{ httpEquiv: "refresh", content: `0; url=${import.meta.env.BASE_URL}${moved.slice(1)}` },
		];
	}

	if (!page) {
		return [{ title: "Not found | Mantine blocks" }];
	}

	return [
		{ title: `${page.path} | Mantine blocks` },
		...(page.description ? [{ name: "description", content: page.description }] : []),
	];
}

export default function ComponentRoute({ params }: Route.ComponentProps) {
	const page = findPage(pathOf(params));
	const moved = movedTo(pathOf(params));

	if (!page && moved) {
		return <Navigate to={moved} replace />;
	}

	if (!page) {
		return (
			<Center h="100%">
				<EmptyState
					icon={<IconSearch />}
					title={`No page named ${pathOf(params).slice(1)}.`}
					description="Looks like you found a dead link."
				>
					<EmptyState.Actions>
						<Anchor component={Link} to="/">
							Go home
						</Anchor>
					</EmptyState.Actions>
				</EmptyState>
			</Center>
		);
	}

	const { intro, tabs } = pageContent(page);

	return (
		<div key={page.path} className={classes.root}>
			<Stack className={classes.header} gap="lg">
				<div>
					<Title>{page.name}</Title>
					<Text size="lg" c="dimmed" mt="xs">
						{page.description}
					</Text>
				</div>
				{intro.map(renderBlock)}
			</Stack>

			<Tabs defaultValue={tabs[0]?.label} keepMounted={false}>
				<Tabs.List className={classes.tabsList}>
					{tabs.map((tab) => (
						<Tabs.Tab key={tab.label} value={tab.label}>
							{tab.label}
						</Tabs.Tab>
					))}
				</Tabs.List>
				{tabs.map((tab) => (
					<Tabs.Panel key={tab.label} value={tab.label}>
						<div className={classes.content}>
							<Stack className={classes.main} gap="xl" data-with-toc={tab.withToc || undefined}>
								{tab.sections.map((blocks, index) => (
									// biome-ignore lint/suspicious/noArrayIndexKey: sections are static and never reorder
									<Stack key={index} gap="lg">
										{blocks.map(renderBlock)}
									</Stack>
								))}
							</Stack>
							{tab.withToc && <TableOfContents selector={`.${classes.main} [data-toc]`} />}
						</div>
					</Tabs.Panel>
				))}
			</Tabs>
		</div>
	);
}
