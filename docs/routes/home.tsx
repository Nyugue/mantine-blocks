import { Stack, Text, Title } from "@mantine/core";
import { Catalogue, Examples } from "../Catalogue";
import guideSource from "../getting-started.md?raw";
import { groups, markdownBlocks } from "../pages";
import { renderBlock } from "../renderBlock";
import { TableOfContents } from "../TableOfContents";
import classes from "./home.module.css";

const description = "Ready-made React 19 and Mantine 9 components to quickly bootstrap your next internal app";

const guide = markdownBlocks(guideSource);

export function meta() {
	return [{ title: "Mantine blocks" }, { name: "description", content: description }];
}

export default function Home() {
	return (
		<div className={classes.layout}>
			<Stack className={classes.root} gap={48}>
				<div>
					<Title>Mantine blocks</Title>
					<Text size="lg" c="dimmed" mt="xs">
						{description}
					</Text>
				</div>

				<Examples />

				<Stack gap="lg">{guide.map(renderBlock)}</Stack>

				<Catalogue groups={groups} />
			</Stack>
			<TableOfContents selector={`.${classes.root} [data-toc]`} />
		</div>
	);
}
