import { Stack, Text, Title } from "@mantine/core";
import { Catalogue, Examples } from "../Catalogue";
import { markdownBlocks, refineGroups } from "../pages";
import guideSource from "../refine/getting-started.md?raw";
import { renderBlock } from "../renderBlock";
import { TableOfContents } from "../TableOfContents";
import classes from "./home.module.css";

const description =
	"The blocks bound to Refine's headless core: they load, link and check access through your Refine app";

const guide = markdownBlocks(guideSource);

export function meta() {
	return [{ title: "Refine | Mantine blocks" }, { name: "description", content: description }];
}

export default function RefineGuide() {
	return (
		<div className={classes.layout}>
			<Stack className={classes.root} gap={48}>
				<div>
					<Title>Refine</Title>
					<Text size="lg" c="dimmed" mt="xs">
						{description}
					</Text>
				</div>

				<Examples />

				<Stack gap="lg">{guide.map(renderBlock)}</Stack>

				<Catalogue groups={refineGroups} />
			</Stack>
			<TableOfContents selector={`.${classes.root} [data-toc]`} />
		</div>
	);
}
