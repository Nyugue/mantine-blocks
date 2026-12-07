import { Catalogue } from "../Catalogue";
import { GuidePage } from "../GuidePage";
import { blockGroups, groups, resourceGroups } from "../pages";

const description = "Every component of the three tabs, with a preview";

const [resourceComponents, ...fieldTypes] = resourceGroups;

const catalogue = [
	...(resourceComponents ? [{ ...resourceComponents, label: "Resources" }] : []),
	...fieldTypes,
	...blockGroups,
	...groups,
];

export function meta() {
	return [{ title: "Components | Mantine blocks" }, { name: "description", content: description }];
}

export default function Components() {
	return (
		<GuidePage title="Components" description={description} blocks={[]}>
			<Catalogue groups={catalogue} />
		</GuidePage>
	);
}
