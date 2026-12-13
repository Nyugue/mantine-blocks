import {
	IconCategory,
	IconPackage,
	IconPhoto,
	IconShoppingCart,
	IconTruckDelivery,
	IconUsers,
	IconX,
} from "@tabler/icons-react";
import type { Category, Customer, Order, Product } from "data-generator-retail";
import { defineResource } from "mantine-admin-kit";

const settled = (order: Order) => (order.status === "ordered" ? undefined : `It's already ${order.status}`);

export const orders = defineResource<Order>({
	name: "orders",
	icon: IconShoppingCart,
	title: "reference",
	status: "status",
	fields: [
		{ name: "date", type: "datetime", sortable: true, filterable: true },
		{ name: "reference", type: "text", sortable: true },
		{ name: "customer_id", type: "relation", resource: "customers", filterable: true },
		{
			name: "status",
			type: "enum",
			statusNamespace: "order",
			required: true,
			filterable: true,
			options: [
				{ value: "ordered", label: "Ordered" },
				{ value: "delivered", label: "Delivered" },
				{ value: "cancelled", label: "Cancelled" },
			],
		},
		{ name: "total", type: "money", sortable: true, filterable: true },
		{ name: "returned", type: "checkbox", filterable: true },
	],
	form: ["status", "returned"],
	create: false,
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
		{ name: "reference", type: "text", sortable: true, required: true },
		{ name: "category_id", type: "relation", resource: "categories", required: true, filterable: true },
		{ name: "width", type: "number", sortable: true, required: true, min: 0 },
		{ name: "height", type: "number", sortable: true, required: true, min: 0 },
		{ name: "price", type: "money", sortable: true, required: true, filterable: true },
		{ name: "stock", type: "number", sortable: true, required: true, min: 0, filterable: true },
		{ name: "sales", type: "number", sortable: true, filterable: true },
		{ name: "image", type: "text", description: "The address of the poster's full-size image" },
		{ name: "thumbnail", type: "text", description: "The address of the small image lists show" },
		{ name: "description", type: "longtext" },
	],
	columns: ["reference", "category_id", "width", "height", "price", "stock", "sales"],
	form: [
		{ title: "Details", fields: ["reference", "category_id", "description", "width", "height", "price", "stock"] },
		{ title: "Images", description: "Where the shop loads the poster from", fields: ["image", "thumbnail"] },
	],
	actions: {
		restock: {
			label: "Restock",
			icon: IconPackage,
			fields: [{ name: "quantity", label: "Posters received", type: "number", required: true, min: 1 }],
			update: (product, { quantity }) => ({ stock: product.stock + quantity }),
		},
	},
});

export const categories = defineResource<Category>({
	name: "categories",
	icon: IconCategory,
	title: "name",
	fields: [{ name: "name", type: "text", sortable: true, required: true }],
});

export const customers = defineResource<Customer>({
	name: "customers",
	icon: IconUsers,
	title: (customer) => `${customer.first_name} ${customer.last_name}`,
	fields: [
		{ name: "first_name", type: "text", sortable: true, required: true },
		{ name: "last_name", type: "text", sortable: true, required: true },
		{ name: "email", type: "text", required: true },
		{ name: "birthday", type: "date" },
		{ name: "address", type: "longtext" },
		{ name: "zipcode", type: "text" },
		{ name: "city", type: "text" },
		{ name: "stateAbbr", label: "State", type: "text" },
		{ name: "last_seen", type: "date", sortable: true, filterable: true },
		{ name: "nb_orders", label: "Orders", type: "number", sortable: true, filterable: true },
		{ name: "total_spent", type: "money", sortable: true, filterable: true },
		{ name: "latest_purchase", type: "date", sortable: true },
		{ name: "has_newsletter", label: "Newsletter", type: "checkbox", filterable: true },
		{
			name: "groups",
			label: "Segments",
			type: "multienum",
			filterable: true,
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
	columns: [
		"first_name",
		"last_name",
		"last_seen",
		"nb_orders",
		"total_spent",
		"latest_purchase",
		"has_newsletter",
		"groups",
	],
	form: [
		{ title: "Identity", fields: ["first_name", "last_name", "email", "birthday"] },
		{ title: "Address", fields: ["address", "zipcode", "city", "stateAbbr"] },
		{ title: "Stats", fields: ["groups", "has_newsletter"] },
	],
});
