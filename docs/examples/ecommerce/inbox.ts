import type { Db } from "data-generator-retail";
import type { InboxProvider } from "mantine-admin-kit";
import type { InboxNotification } from "mantine-saas-kit";

const base = "/examples/ecommerce";
const perPage = 8;

const latest = <Row extends { date: string }>(rows: Row[]) =>
	rows.toSorted((first, second) => second.date.localeCompare(first.date)).slice(0, 10);

/** An inbox over the shop's latest orders and the reviews waiting for moderation, kept for the visit */
export function inboxOf(data: Db): InboxProvider {
	const customers = new Map(data.customers.map((customer) => [customer.id, customer]));

	const actor = (id: number) => {
		const customer = customers.get(id);

		return (
			customer && { name: `${customer.first_name} ${customer.last_name}`, avatarUrl: customer.avatar || undefined }
		);
	};

	const newestFirst = (first: InboxNotification, second: InboxNotification) =>
		String(second.createdAt).localeCompare(String(first.createdAt));

	let notifications: InboxNotification[] = [
		...latest(data.orders.filter((order) => order.status === "ordered")).map((order, index) => ({
			id: `order-${order.id}`,
			actor: actor(order.customer_id),
			title: `New order ${order.reference}`,
			body: order.basket.length === 1 ? "1 poster" : `${order.basket.length} posters`,
			createdAt: order.date,
			read: index > 2,
			href: `${base}/orders/${order.id}`,
		})),
		...latest(data.reviews.filter((review) => review.status === "pending")).map((review, index) => ({
			id: `review-${review.id}`,
			actor: actor(review.customer_id),
			title: `A ${review.rating}-star review waits for moderation`,
			body: review.comment,
			createdAt: review.date,
			read: index > 1,
			href: `${base}/reviews/${review.id}`,
		})),
	].toSorted(newestFirst);

	return {
		getNotifications: async ({ cursor }) => {
			const start = Number(cursor ?? 0);
			const next = start + perPage;

			return {
				notifications: notifications.slice(start, next),
				nextCursor: next < notifications.length ? String(next) : undefined,
			};
		},
		getUnreadCount: async () => notifications.filter((notification) => !notification.read).length,
		setRead: async (notification, read) => {
			notifications = notifications.map((other) => (other.id === notification.id ? { ...other, read } : other));
		},
		archive: async (notification) => {
			notifications = notifications.filter((other) => other.id !== notification.id);
		},
		unarchive: async (notification) => {
			notifications = [...notifications, notification].toSorted(newestFirst);
		},
		markAllRead: async () => {
			notifications = notifications.map((notification) => ({ ...notification, read: true }));
		},
	};
}
