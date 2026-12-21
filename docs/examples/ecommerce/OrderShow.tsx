import { Group, Text } from "@mantine/core";
import type { Customer, Order, Product } from "data-generator-retail";
import { ResourceDetailPage, useCreatePath } from "mantine-admin-kit";
import { type FieldDefinition, FieldValue, Panel, RecordDetails, RecordTable } from "mantine-blocks";
import { useGetMany, useRecordContext, useReference } from "ra-core";

export function OrderShow() {
	return (
		<ResourceDetailPage>
			<Basket />
			<ShippingAddress />
		</ResourceDetailPage>
	);
}

function Basket() {
	const order = useRecordContext<Order>();
	const createPath = useCreatePath();
	const { data: products = [], isPending } = useGetMany<Product>("products", {
		ids: order?.basket.map(({ product_id }) => product_id) ?? [],
	});

	if (!order) {
		return null;
	}

	const lines = order.basket.flatMap(({ product_id, quantity }) => {
		const product = products.find(({ id }) => id === product_id);

		return product ? [{ ...product, quantity, total: product.price * quantity }] : [];
	});
	const totals: FieldDefinition[] = [
		{ name: "total_ex_taxes", label: "Subtotal", type: "money" },
		{ name: "delivery_fees", label: "Delivery", type: "money" },
		{ name: "taxes", label: `Taxes (${Math.round(order.tax_rate * 100)}%)`, type: "money" },
		{ name: "total", label: "Total", type: "money" },
	];

	return (
		<Panel title="Items" bodyPadding={0}>
			<RecordTable
				records={lines}
				fetching={isPending}
				columns={[
					{
						accessor: "reference",
						title: "Poster",
						href: (line) => createPath({ resource: "products", id: line.id, type: "show" }),
						render: (line) => (
							<Group gap="sm" wrap="nowrap">
								<FieldValue type="thumbnail" value={line.thumbnail} />
								{line.reference}
							</Group>
						),
					},
					{ accessor: "quantity", type: "number" },
					{ accessor: "price", title: "Unit price", type: "money" },
					{ accessor: "total", type: "money" },
				]}
			/>
			<Panel.Footer>
				<RecordDetails
					record={order}
					fields={totals}
					maw={320}
					ml="auto"
					styles={{ itemValue: { textAlign: "right" } }}
				/>
			</Panel.Footer>
		</Panel>
	);
}

function ShippingAddress() {
	const order = useRecordContext<Order>();
	const { referenceRecord: customer } = useReference<Customer>({
		reference: "customers",
		id: order?.customer_id ?? "",
		options: { enabled: order !== undefined },
	});

	return (
		<Panel title="Shipping address">
			{customer && (
				<Text size="sm">
					{customer.first_name} {customer.last_name}
					<br />
					{customer.address}
					<br />
					{customer.city}, {customer.stateAbbr} {customer.zipcode}
				</Text>
			)}
		</Panel>
	);
}
