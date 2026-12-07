import guideSource from "../adopting.md?raw";
import { GuidePage } from "../GuidePage";
import { markdownBlocks } from "../pages";

const description = "Move an app you already have to the blocks, one step at a time";

const guide = markdownBlocks(guideSource);

export function meta() {
	return [{ title: "Adopt in an existing app | Mantine blocks" }, { name: "description", content: description }];
}

export default function AdoptingGuide() {
	return <GuidePage title="Adopt in an existing app" description={description} blocks={guide} />;
}
