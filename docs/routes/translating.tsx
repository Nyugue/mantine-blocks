import { GuidePage } from "../GuidePage";
import { markdownBlocks } from "../pages";
import guideSource from "../translating.md?raw";

const description = "Pass your translations to every block, from any i18n library";

const guide = markdownBlocks(guideSource);

export function meta() {
	return [{ title: "Translate the blocks | Mantine blocks" }, { name: "description", content: description }];
}

export default function TranslatingGuide() {
	return <GuidePage title="Translate the blocks" description={description} blocks={guide} />;
}
