import { Stack, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";
import type { markdownBlocks } from "./pages";
import { renderBlock } from "./renderBlock";
import classes from "./routes/home.module.css";
import { TableOfContents } from "./TableOfContents";

interface GuidePageProps {
	title: string;
	description?: string;
	blocks: ReturnType<typeof markdownBlocks>;
	intro?: ReactNode;
	children?: ReactNode;
}

export function GuidePage({ title, description, blocks, intro, children }: GuidePageProps) {
	return (
		<div className={classes.layout}>
			<Stack className={classes.root} gap={32}>
				<div>
					<Title>{title}</Title>
					{description && (
						<Text size="lg" c="dimmed" mt="xs">
							{description}
						</Text>
					)}
				</div>

				{intro}

				<Stack gap="lg">{blocks.map(renderBlock)}</Stack>

				{children}
			</Stack>
			<TableOfContents selector={`.${classes.root} [data-toc]`} />
		</div>
	);
}
