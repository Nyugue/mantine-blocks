import { Catalogue } from "../Catalogue";
import { GuidePage } from "../GuidePage";
import { blockGroups, groups, resourceGroups } from "../pages";

const [resourceComponents, ...fieldTypes] = resourceGroups;

const catalogue = [
	...(resourceComponents ? [{ ...resourceComponents, label: "Resources" }] : []),
	...fieldTypes,
	...blockGroups,
	...groups,
];

export function meta() {
	return [{ title: "Components | Mantine blocks" }];
}

export default function Components() {
	return (
		<GuidePage title="Components" blocks={[]}>
			<Catalogue groups={catalogue} />
		</GuidePage>
	);
}
