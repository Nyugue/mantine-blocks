import {
	IconBookmark,
	IconCheck,
	IconChecks,
	IconMessage,
	IconPackage,
	IconPhoto,
	IconShoppingCart,
	IconTruckDelivery,
	IconTruckOff,
	IconUsers,
	IconX,
} from "@tabler/icons-react";
import type { Category, Customer, Order, Product, Review } from "data-generator-retail";
import { defineResource } from "mantine-admin-kit";
import { NumberText } from "mantine-blocks";
import { useGetList } from "ra-core";
import { CustomerList, segments } from "./CustomerPages";
import { OrderShow } from "./OrderShow";
import { ProductCreate, ProductEdit } from "./ProductForms";
import { ReviewShow } from "./ReviewShow";

export const orders = defineResource<Order>({
	name: "orders",
	icon: <IconShoppingCart />,
	status: "status",
	created: "date",
	sort: { field: "date", order: "DESC" },
	fields: [
		{ name: "date", type: "datetime", sortable: true, filterable: true, disabled: true },
		{ name: "reference", type: "text", sortable: true, disabled: true },
		{ name: "customer_id", type: "relation", resource: "customers", filterable: true, disabled: true },
		{
			name: "status",
			type: "enum",
			statusNamespace: "order",
			required: true,
			filterable: true,
			disabled: true,
			options: [
				{ value: "ordered", label: "Ordered", stage: "started" },
				{ value: "delivered", label: "Delivered", stage: "done" },
				{ value: "cancelled", label: "Cancelled", stage: "canceled" },
			],
		},
		{ name: "total", type: "money", sortable: true, filterable: true, disabled: true },
		{ name: "returned", type: "checkbox", filterable: true },
	],
	columns: ["date", "reference", "customer_id", "status", "total"],
	sections: [
		{ title: "Order", fields: ["reference", "date", "status", "returned"] },
		{ title: "Customer", fields: ["customer_id"] },
	],
	show: OrderShow,
	create: false,
	delete: false,
	actions: {
		cancel: {
			label: "Cancel order",
			icon: <IconX />,
			tone: "danger",
			confirm: "The customer won't get it, and it can't be delivered afterwards.",
			cancelLabel: "Keep order",
			hidden: (order) => order.status !== "ordered",
			update: { status: "cancelled" },
		},
		deliver: {
			label: "Mark as delivered",
			icon: <IconTruckDelivery />,
			hidden: (order) => order.status !== "ordered",
			update: { status: "delivered" },
		},
		undeliver: {
			label: "Mark as not delivered",
			icon: <IconTruckOff />,
			hidden: (order) => order.status !== "delivered",
			update: { status: "ordered" },
		},
	},
});

export const products = defineResource<Product>({
	name: "products",
	group: "Catalog",
	icon: <IconPhoto />,
	fields: [
		{ name: "image", type: "image", description: "The address of the poster's full-size image" },
		{ name: "reference", label: "Name", type: "text", sortable: true, required: true },
		{ name: "category_id", type: "relation", resource: "categories", required: true, filterable: true },
		{ name: "width", label: "Width (cm)", type: "dimension", sortable: true, required: true, min: 0 },
		{ name: "height", label: "Height (cm)", type: "dimension", sortable: true, required: true, min: 0 },
		{ name: "price", type: "money", sortable: true, required: true, filterable: true },
		{ name: "stock", type: "number", sortable: true, required: true, min: 0, filterable: true },
		{ name: "sales", type: "number", sortable: true, filterable: true, disabled: true },
		{ name: "thumbnail", type: "thumbnail", description: "The address of the small image lists show" },
		{ name: "description", type: "longtext" },
	],
	columns: ["thumbnail", "reference", "category_id", "width", "height", "price", "stock", "sales"],
	sections: [
		{ title: "Image", fields: ["image", "thumbnail"] },
		{ title: "Details", fields: ["reference", "category_id", "width", "height", "price", "stock", "sales"] },
		{ title: "Description", fields: ["description"] },
	],
	edit: ProductEdit,
	create: ProductCreate,
	actions: {
		restock: {
			label: "Restock",
			icon: <IconPackage />,
			fields: [{ name: "quantity", label: "Posters received", type: "number", required: true, min: 1 }],
			update: (product, { quantity }) => ({ stock: product.stock + quantity }),
		},
	},
});

export const categories = defineResource<Category>({
	name: "categories",
	group: "Catalog",
	icon: <IconBookmark />,
	fields: [{ name: "name", type: "text", sortable: true, required: true }],
});

export const customers = defineResource<Customer>({
	name: "customers",
	icon: <IconUsers />,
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
		{ name: "first_seen", type: "date", sortable: true, filterable: true, disabled: true },
		{ name: "last_seen", type: "date", sortable: true, filterable: true, disabled: true },
		{ name: "nb_orders", label: "Orders", type: "number", sortable: true, filterable: true, disabled: true },
		{ name: "total_spent", type: "money", sortable: true, filterable: true, disabled: true },
		{ name: "latest_purchase", type: "date", sortable: true, disabled: true },
		{ name: "has_newsletter", label: "Newsletter", type: "checkbox", filterable: true },
		{ name: "groups", label: "Segments", type: "multienum", filterable: true, options: segments },
	],
	list: CustomerList,
	sections: [
		{ title: "Identity", fields: ["first_name", "last_name", "email", "birthday"] },
		{ title: "Address", fields: ["address", "zipcode", "city", "stateAbbr"] },
		{
			title: "Stats",
			fields: ["first_seen", "last_seen", "nb_orders", "total_spent", "latest_purchase", "groups", "has_newsletter"],
		},
	],
});

function PendingReviews() {
	const { total } = useGetList<Review>("reviews", {
		filter: { status: "pending" },
		pagination: { page: 1, perPage: 1 },
	});

	if (total === undefined) {
		return "Every pending review will be published.";
	}

	return (
		<>
			<NumberText value={total} forms={{ one: "pending review", other: "pending reviews" }} /> will be published.
		</>
	);
}

const already = (status: Review["status"]) => (review: Review) =>
	review.status === status ? `It's already ${status}` : undefined;

const longestTitle = 40;

function headline(comment: string) {
	const [first = ""] = comment.trim().split(/(?<=[.!?])\s/);
	const sentence = first.replace(/\.$/, "");

	if (sentence.length <= longestTitle) {
		return sentence;
	}

	const cut = sentence.slice(0, longestTitle + 1);
	const end = cut.lastIndexOf(" ");

	return `${cut.slice(0, end > 0 ? end : longestTitle).replace(/[,;:]$/, "")}…`;
}

export const reviews = defineResource<Review>({
	name: "reviews",
	title: (review) => headline(review.comment),
	sort: { field: "date", order: "DESC" },
	icon: <IconMessage />,
	status: "status",
	created: "date",
	fields: [
		{ name: "date", type: "datetime", sortable: true, filterable: true, disabled: true },
		{ name: "customer_id", type: "relation", resource: "customers", filterable: true, disabled: true },
		{ name: "product_id", type: "relation", resource: "products", filterable: true, disabled: true },
		{ name: "order_id", type: "relation", resource: "orders", disabled: true },
		{ name: "rating", type: "rating", sortable: true, filterable: true, min: 1, max: 5, disabled: true },
		{ name: "comment", type: "longtext", required: true },
		{
			name: "status",
			type: "enum",
			statusNamespace: "review",
			filterable: true,
			disabled: true,
			options: [
				{ value: "pending", label: "Pending", stage: "todo" },
				{ value: "accepted", label: "Accepted", stage: "done" },
				{ value: "rejected", label: "Rejected", stage: "canceled" },
			],
		},
	],
	columns: ["date", "customer_id", "product_id", "rating", "comment", "status"],
	sections: [
		{ title: "Review", fields: ["date", "status", "rating", "comment"] },
		{ title: "Order", fields: ["customer_id", "product_id", "order_id"] },
	],
	show: ReviewShow,
	create: false,
	delete: false,
	actions: {
		reject: {
			label: "Reject",
			icon: <IconX />,
			tone: "danger",
			disabledReason: already("rejected"),
			update: { status: "rejected" },
		},
		accept: {
			label: "Accept",
			icon: <IconCheck />,
			disabledReason: already("accepted"),
			update: { status: "accepted" },
		},
	},
	collectionActions: {
		acceptPending: {
			label: "Accept all pending",
			icon: <IconChecks />,
			confirm: <PendingReviews />,
			run: async ({ dataProvider }) => {
				const { data } = await dataProvider.getList<Review>("reviews", {
					filter: { status: "pending" },
					pagination: { page: 1, perPage: 1000 },
					sort: { field: "id", order: "ASC" },
				});

				await dataProvider.updateMany("reviews", { ids: data.map(({ id }) => id), data: { status: "accepted" } });
			},
		},
	},
});
