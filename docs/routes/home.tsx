import { Examples } from "../Catalogue";
import { GuidePage } from "../GuidePage";
import guideSource from "../getting-started.md?raw";
import { siteDescription as description, markdownBlocks } from "../pages";

const guide = markdownBlocks(guideSource);

export function meta() {
	return [{ title: "Mantine blocks" }, { name: "description", content: description }];
}

export default function Home() {
	return <GuidePage title="Mantine blocks" description={description} blocks={guide} intro={<Examples />} />;
}
