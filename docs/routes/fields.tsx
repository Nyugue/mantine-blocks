import guideSource from "../fields.md?raw";
import { GuidePage } from "../GuidePage";
import { markdownBlocks } from "../pages";

const description = "Describe your records once: filters, table columns and forms read the same fields";

const guide = markdownBlocks(guideSource);

export function meta() {
	return [{ title: "Fields | Mantine blocks" }, { name: "description", content: description }];
}

export default function FieldsGuide() {
	return <GuidePage title="Fields" description={description} blocks={guide} />;
}
