import { GuidePage } from "../GuidePage";
import { markdownBlocks } from "../pages";
import guideSource from "../resources/getting-started.md?raw";

const description =
	"The blocks bound to your resources: they load, link, save and check access through the definitions you write";

const guide = markdownBlocks(guideSource);

export function meta() {
	return [{ title: "Resources | Mantine blocks" }, { name: "description", content: description }];
}

export default function ResourcesGuide() {
	return <GuidePage title="Resources" description={description} blocks={guide} />;
}
