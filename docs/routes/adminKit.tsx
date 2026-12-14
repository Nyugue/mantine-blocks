import guideSource from "../admin-kit.md?raw";
import { Examples } from "../Catalogue";
import { GuidePage } from "../GuidePage";
import { markdownBlocks } from "../pages";

const description = "A whole admin panel from definitions of your resources, on ra-core";

const guide = markdownBlocks(guideSource);

export function meta() {
	return [{ title: "Admin kit | Mantine blocks" }, { name: "description", content: description }];
}

export default function AdminKitGuide() {
	return <GuidePage title="Admin kit" description={description} blocks={guide} intro={<Examples />} />;
}
