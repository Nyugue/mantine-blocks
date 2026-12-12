import guideSource from "../blocks.md?raw";
import { GuidePage } from "../GuidePage";
import { markdownBlocks } from "../pages";

const description = "Components for any Mantine app, fed through props: install them and set up their provider";

const guide = markdownBlocks(guideSource);

export function meta() {
	return [{ title: "Blocks | Mantine blocks" }, { name: "description", content: description }];
}

export default function BlocksGuide() {
	return <GuidePage title="Blocks" description={description} blocks={guide} />;
}
