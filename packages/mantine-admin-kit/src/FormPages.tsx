import { Panel } from "mantine-blocks";
import { useResourceDefinition } from "ra-core";
import { Create } from "./Create";
import { Edit } from "./Edit";
import { ResourceForm } from "./ResourceForm";

export function EditPage() {
	const { hasShow } = useResourceDefinition();

	return (
		<Edit redirect={hasShow ? "show" : "list"}>
			<Panel>
				<ResourceForm />
			</Panel>
		</Edit>
	);
}

export function CreatePage() {
	const { hasShow, hasEdit } = useResourceDefinition();

	return (
		<Create redirect={hasShow ? "show" : hasEdit ? "edit" : "list"}>
			<Panel>
				<ResourceForm />
			</Panel>
		</Create>
	);
}
