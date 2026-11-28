import { CodeHighlight } from "@mantine/code-highlight";
import { Alert, Anchor, Center, EmptyState, Stack, Tabs, Text, Title, Typography } from "@mantine/core";
import { Demo } from "@mantinex/demo";
import { IconSearch } from "@tabler/icons-react";
import { Link } from "react-router";
import { type Block, findPage, pageContent } from "../pages";
import { TableOfContents } from "../TableOfContents";
import type { Route } from "./+types/component";
import classes from "./component.module.css";

export function meta({ params }: Route.MetaArgs) {
	const page = findPage(params.name);

	if (!page) return [{ title: "Not found | Mantine blocks" }];

	return [
		{ title: `${page.name} | Mantine blocks` },
		...(page.description ? [{ name: "description", content: page.description }] : []),
	];
}

function renderBlock(block: Block, key: number) {
	switch (block.type) {
		case "html":
			// biome-ignore lint/security/noDangerouslySetInnerHtml: renders this repository's own docs pages, never user input
			return <Typography key={key} dangerouslySetInnerHTML={{ __html: block.html }} />;
		case "code":
			return <CodeHighlight key={key} code={block.code} language={block.language} withBorder radius="md" />;
		case "demo":
			return block.data ? (
				<Demo key={key} data={block.data} />
			) : (
				<Alert key={key} color="red" title={`No demo named "${block.name}"`}>
					Export it from this component's demos/index.ts.
				</Alert>
			);
	}
}

export default function ComponentRoute({ params }: Route.ComponentProps) {
	const page = findPage(params.name);

	if (!page) {
		return (
			<Center h="100%">
				<EmptyState
					icon={<IconSearch />}
					title={`No component named ${params.name}.`}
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
		<div key={page.name} className={classes.root}>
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
							{tab.withToc && <TableOfContents selector={`.${classes.main} :is(h2, h3)[id]`} />}
						</div>
					</Tabs.Panel>
				))}
			</Tabs>
		</div>
	);
}
