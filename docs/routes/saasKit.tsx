import { Catalogue } from "../Catalogue";
import { GuidePage } from "../GuidePage";
import { markdownBlocks, saasKitGroups } from "../pages";
import guideSource from "../saas-kit.md?raw";

const description = "Common SaaS components for simple, modern and coherent experience";

const guide = markdownBlocks(guideSource);

export function meta() {
	return [{ title: "SaaS kit | Mantine blocks" }, { name: "description", content: description }];
}

export default function SaasKitGuide() {
	return (
		<GuidePage title="SaaS kit" description={description} blocks={guide}>
			<Catalogue groups={saasKitGroups} />
		</GuidePage>
	);
}
