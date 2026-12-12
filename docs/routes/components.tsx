import { Catalogue } from "../Catalogue";
import { GuidePage } from "../GuidePage";
import { blockGroups, fieldGroups, groups } from "../pages";

const catalogue = [...fieldGroups, ...blockGroups, ...groups];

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
