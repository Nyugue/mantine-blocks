import { IconCategory, IconPhoto, IconShoppingCart, IconTruckDelivery, IconUsers, IconX } from "@tabler/icons-react";
import type { Category, Customer, Order, Product } from "data-generator-retail";
import { defineResource } from "mantine-admin-kit";

const settled = (order: Order) => (order.status === "ordered" ? undefined : `It's already ${order.status}`);

export const orders = defineResource<Order>({
	name: "orders",
	icon: IconShoppingCart,
	title: "reference",
	status: "status",
	fields: [
		{ name: "date", type: "datetime", sortable: true },
		{ name: "reference", type: "text", sortable: true },
		{ name: "customer_id", type: "relation", resource: "customers" },
		{
			name: "status",
			type: "enum",
			statusNamespace: "order",
			options: [
				{ value: "ordered", label: "Ordered" },
				{ value: "delivered", label: "Delivered" },
				{ value: "cancelled", label: "Cancelled" },
			],
		},
		{ name: "total", type: "money", sortable: true },
		{ name: "returned", type: "boolean" },
	],
	actions: {
		cancel: {
			label: "Cancel order",
			icon: IconX,
			tone: "danger",
			confirm: "The customer won't get it, and it can't be delivered afterwards.",
			disabledReason: settled,
			update: { status: "cancelled" },
		},
		deliver: {
			label: "Mark as delivered",
			icon: IconTruckDelivery,
			disabledReason: settled,
			update: { status: "delivered" },
		},
	},
});

export const products = defineResource<Product>({
	name: "products",
	icon: IconPhoto,
	title: "reference",
	fields: [
		{ name: "reference", type: "text", sortable: true },
		{ name: "category_id", type: "relation", resource: "categories" },
		{ name: "width", type: "number", sortable: true },
		{ name: "height", type: "number", sortable: true },
		{ name: "price", type: "money", sortable: true },
		{ name: "stock", type: "number", sortable: true },
		{ name: "sales", type: "number", sortable: true },
	],
});

export const categories = defineResource<Category>({
	name: "categories",
	icon: IconCategory,
	title: "name",
	fields: [{ name: "name", type: "text", sortable: true }],
});

export const customers = defineResource<Customer>({
	name: "customers",
	icon: IconUsers,
	title: (customer) => `${customer.first_name} ${customer.last_name}`,
	fields: [
		{ name: "first_name", type: "text", sortable: true },
		{ name: "last_name", type: "text", sortable: true },
		{ name: "last_seen", type: "date", sortable: true },
		{ name: "nb_orders", label: "Orders", type: "number", sortable: true },
		{ name: "total_spent", type: "money", sortable: true },
		{ name: "latest_purchase", type: "date", sortable: true },
		{ name: "has_newsletter", label: "Newsletter", type: "boolean" },
		{
			name: "groups",
			label: "Segments",
			type: "multienum",
			options: [
				{ value: "collector", label: "Collector" },
				{ value: "compulsive", label: "Compulsive" },
				{ value: "ordered_once", label: "Ordered once" },
				{ value: "regular", label: "Regular" },
				{ value: "returns", label: "Returns" },
				{ value: "reviewer", label: "Reviewer" },
			],
		},
	],
});
