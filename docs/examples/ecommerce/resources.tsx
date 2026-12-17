import {
	IconBookmark,
	IconCheck,
	IconChecks,
	IconMessage,
	IconPackage,
	IconPhoto,
	IconShoppingCart,
	IconTruckDelivery,
	IconUsers,
	IconX,
} from "@tabler/icons-react";
import type { Category, Customer, Order, Product, Review } from "data-generator-retail";
import { defineResource } from "mantine-admin-kit";
import { ProductCreate, ProductEdit } from "./ProductForms";

const settled = (order: Order) => (order.status === "ordered" ? undefined : `It's already ${order.status}`);

export const orders = defineResource<Order>({
	name: "orders",
	icon: <IconShoppingCart size={18} />,
	status: "status",
	sort: { field: "date", order: "DESC" },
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
			icon: <IconX size="1em" />,
			tone: "danger",
			confirm: "The customer won't get it, and it can't be delivered afterwards.",
			disabledReason: settled,
			update: { status: "cancelled" },
		},
		deliver: {
			label: "Mark as delivered",
			icon: <IconTruckDelivery size="1em" />,
			disabledReason: settled,
			update: { status: "delivered" },
		},
	},
});

export const products = defineResource<Product>({
	name: "products",
	group: "Catalog",
	icon: <IconPhoto size={18} />,
	fields: [
		{ name: "reference", type: "text", sortable: true, required: true },
		{ name: "category_id", type: "relation", resource: "categories", required: true, filterable: true },
		{ name: "width", type: "number", sortable: true, required: true, min: 0 },
		{ name: "height", type: "number", sortable: true, required: true, min: 0 },
		{ name: "price", type: "money", sortable: true, required: true, filterable: true },
		{ name: "stock", type: "number", sortable: true, required: true, min: 0, filterable: true },
		{ name: "sales", type: "number", sortable: true, filterable: true },
		{ name: "image", type: "url", description: "The address of the poster's full-size image" },
		{ name: "thumbnail", type: "url", description: "The address of the small image lists show" },
		{ name: "description", type: "longtext" },
	],
	columns: ["reference", "category_id", "width", "height", "price", "stock", "sales"],
	edit: ProductEdit,
	create: ProductCreate,
	actions: {
		restock: {
			label: "Restock",
			icon: <IconPackage size="1em" />,
			fields: [{ name: "quantity", label: "Posters received", type: "number", required: true, min: 1 }],
			update: (product, { quantity }) => ({ stock: product.stock + quantity }),
		},
	},
});

export const categories = defineResource<Category>({
	name: "categories",
	group: "Catalog",
	icon: <IconBookmark size={18} />,
	fields: [{ name: "name", type: "text", sortable: true, required: true }],
});

export const customers = defineResource<Customer>({
	name: "customers",
	icon: <IconUsers size={18} />,
	title: (customer) => `${customer.first_name} ${customer.last_name}`,
	fields: [
		{ name: "first_name", type: "text", sortable: true, required: true },
		{ name: "last_name", type: "text", sortable: true, required: true },
		{ name: "email", type: "email", required: true },
		{ name: "birthday", type: "date" },
		{ name: "address", type: "longtext" },
		{ name: "zipcode", type: "text" },
		{ name: "city", type: "text" },
		{ name: "stateAbbr", label: "State", type: "text" },
		{ name: "first_seen", type: "date", sortable: true, filterable: true },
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

const pending = (review: Review) => (review.status === "pending" ? undefined : `It's already ${review.status}`);

export const reviews = defineResource<Review>({
	name: "reviews",
	group: "Catalog",
	title: (review) => `Review ${review.id}`,
	sort: { field: "date", order: "DESC" },
	icon: <IconMessage size={18} />,
	status: "status",
	fields: [
		{ name: "date", type: "datetime", sortable: true, filterable: true },
		{ name: "customer_id", type: "relation", resource: "customers", filterable: true },
		{ name: "product_id", type: "relation", resource: "products", filterable: true },
		{ name: "order_id", type: "relation", resource: "orders" },
		{ name: "rating", type: "number", sortable: true, filterable: true, min: 1, max: 5 },
		{ name: "comment", type: "longtext", required: true },
		{
			name: "status",
			type: "enum",
			statusNamespace: "review",
			filterable: true,
			options: [
				{ value: "pending", label: "Pending" },
				{ value: "accepted", label: "Accepted" },
				{ value: "rejected", label: "Rejected" },
			],
		},
	],
	columns: ["date", "customer_id", "product_id", "rating", "status"],
	form: ["comment"],
	create: false,
	actions: {
		reject: {
			label: "Reject",
			icon: <IconX size="1em" />,
			tone: "danger",
			disabledReason: pending,
			update: { status: "rejected" },
		},
		accept: {
			label: "Accept",
			icon: <IconCheck size="1em" />,
			disabledReason: pending,
			update: { status: "accepted" },
		},
	},
	collectionActions: {
		acceptPending: {
			label: "Accept all pending",
			icon: <IconChecks size="1em" />,
			confirm: "Every pending review will be published.",
			run: async ({ dataProvider }) => {
				const { data } = await dataProvider.getList<Review>("reviews", {
					filter: { status: "pending" },
					pagination: { page: 1, perPage: 1000 },
					sort: { field: "id", order: "ASC" },
				});

				await dataProvider.updateMany("reviews", { ids: data.map(({ id }) => id), data: { status: "accepted" } });
			},
			successMessage: "Pending reviews accepted",
		},
	},
});
