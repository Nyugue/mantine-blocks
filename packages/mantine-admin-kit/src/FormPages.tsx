import { Panel } from "mantine-blocks";
import { Create } from "./Create";
import { Edit } from "./Edit";
import { ResourceForm } from "./ResourceForm";

export function EditPage() {
	return (
		<Edit>
			<Panel>
				<ResourceForm />
			</Panel>
		</Edit>
	);
}

export function CreatePage() {
	return (
		<Create>
			<Panel>
				<ResourceForm />
			</Panel>
		</Create>
	);
}
