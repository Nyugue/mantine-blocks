import { SimpleGrid } from "@mantine/core";
import { IconAspectRatio, IconCamera, IconMessage, IconNotes } from "@tabler/icons-react";
import { Create, Edit, ResourceInput, ResourceTable, TabbedForm } from "mantine-admin-kit";
import { Panel } from "mantine-blocks";
import { ReferenceManyCountBase, ReferenceManyFieldBase } from "ra-core";

export function ProductEdit() {
	return (
		<Edit>
			<Panel>
				<TabbedForm>
					<TabbedForm.Tab label="Image" icon={<IconCamera size="1em" />}>
						<ImageInputs />
					</TabbedForm.Tab>
					<TabbedForm.Tab label="Details" path="details" icon={<IconAspectRatio size="1em" />}>
						<DetailInputs />
					</TabbedForm.Tab>
					<TabbedForm.Tab label="Description" path="description" icon={<IconNotes size="1em" />}>
						<ResourceInput source="description" />
					</TabbedForm.Tab>
					<TabbedForm.Tab
						label="Reviews"
						path="reviews"
						icon={<IconMessage size="1em" />}
						count={<ReferenceManyCountBase reference="reviews" target="product_id" />}
					>
						<ReferenceManyFieldBase reference="reviews" target="product_id">
							<ResourceTable omit={["product_id"]} bulkActionButtons={false} />
						</ReferenceManyFieldBase>
					</TabbedForm.Tab>
				</TabbedForm>
			</Panel>
		</Edit>
	);
}

export function ProductCreate() {
	return (
		<Create>
			<Panel>
				<TabbedForm defaultValues={{ sales: 0 }}>
					<TabbedForm.Tab label="Image">
						<ImageInputs />
					</TabbedForm.Tab>
					<TabbedForm.Tab label="Details" path="details">
						<DetailInputs />
					</TabbedForm.Tab>
					<TabbedForm.Tab label="Description" path="description">
						<ResourceInput source="description" />
					</TabbedForm.Tab>
				</TabbedForm>
			</Panel>
		</Create>
	);
}

function ImageInputs() {
	return (
		<>
			<ResourceInput source="image" />
			<ResourceInput source="thumbnail" />
		</>
	);
}

function DetailInputs() {
	return (
		<>
			<ResourceInput source="reference" />
			<ResourceInput source="category_id" />
			<SimpleGrid cols={{ base: 1, sm: 2 }}>
				<ResourceInput source="width" />
				<ResourceInput source="height" />
				<ResourceInput source="price" />
				<ResourceInput source="stock" />
			</SimpleGrid>
		</>
	);
}
