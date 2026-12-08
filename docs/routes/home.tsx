import { Examples } from "../Catalogue";
import { GuidePage } from "../GuidePage";
import guideSource from "../getting-started.md?raw";
import { markdownBlocks } from "../pages";

const description =
	"Ready-made React 19 and Mantine 9 components to quickly bootstrap modern and coherent internal apps";

const guide = markdownBlocks(guideSource);

export function meta() {
	return [{ title: "Mantine blocks" }, { name: "description", content: description }];
}

export default function Home() {
	return <GuidePage title="Mantine blocks" description={description} blocks={guide} intro={<Examples />} />;
}
