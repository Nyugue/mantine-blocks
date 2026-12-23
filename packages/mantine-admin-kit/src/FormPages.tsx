import { Create } from "./Create";
import { Edit } from "./Edit";
import { ResourceForm } from "./ResourceForm";

export function EditPage() {
	return (
		<Edit>
			<ResourceForm />
		</Edit>
	);
}

export function CreatePage() {
	return (
		<Create>
			<ResourceForm />
		</Create>
	);
}
