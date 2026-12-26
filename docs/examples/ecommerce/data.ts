import { upperFirst } from "@mantine/hooks";
import type { Db, Product, Review } from "data-generator-retail";

const praise = [
	"Arrived well packed, and the colours are even better than on screen.",
	"Framed it the day it came. It looks great above the sofa.",
	"Sharp print on thick paper. I'll order again.",
	"Bought it as a gift and it went down very well.",
	"Exactly as pictured, and it shipped fast.",
];

const doubts = [
	"Nice print, but the tube was dented and one corner is creased.",
	"Good quality, though the colours are a little darker than on the site.",
	"It took two weeks to arrive. The poster itself is fine.",
	"Smaller than I expected, so check the size before you order.",
];

const complaints = [
	"The print is blurry up close. Not worth the price.",
	"It arrived torn along one edge, and I've asked for a refund.",
	"The colours are washed out, nothing like the photo.",
	"Still waiting for a reply about my damaged poster.",
];

const descriptions = [
	"Printed on heavyweight matte paper that keeps its colours for decades.",
	"A giclée print on cotton paper, with a white border for framing.",
	"Printed to order on satin paper, and shipped rolled in a sturdy tube.",
	"From a limited run, numbered by hand on the back.",
	"Printed on recycled paper with plant-based inks.",
	"A gloss print that brings out the deep blacks of the photo.",
];

const pick = (sentences: string[], index: number) => sentences[index % sentences.length] ?? "";

function commentOn({ id, rating }: Review) {
	if (rating >= 4) {
		return pick(praise, id);
	}

	return rating === 3 ? pick(doubts, id) : pick(complaints, id);
}

const toTenth = (centimetres: number) => Math.round(centimetres * 10) / 10;

const toCents = (dollars: number) => Math.round(dollars * 100);

const totalsInCents = <Row extends { total_ex_taxes: number; delivery_fees: number; taxes: number; total: number }>(
	row: Row,
) => ({
	...row,
	total_ex_taxes: toCents(row.total_ex_taxes),
	delivery_fees: toCents(row.delivery_fees),
	taxes: toCents(row.taxes),
	total: toCents(row.total),
});

const tidied = (product: Product) => ({
	...product,
	price: toCents(product.price),
	width: toTenth(product.width),
	height: toTenth(product.height),
	description: pick(descriptions, product.id),
});

export function readable(data: Db): Db {
	return {
		...data,
		categories: data.categories.map((category) => ({
			...category,
			name: upperFirst(category.name),
		})),
		products: data.products.map(tidied),
		orders: data.orders.map(totalsInCents),
		invoices: data.invoices.map(totalsInCents),
		customers: data.customers.map((customer) => ({ ...customer, total_spent: toCents(customer.total_spent) })),
		reviews: data.reviews.map((review) => ({ ...review, comment: commentOn(review) })),
	};
}
