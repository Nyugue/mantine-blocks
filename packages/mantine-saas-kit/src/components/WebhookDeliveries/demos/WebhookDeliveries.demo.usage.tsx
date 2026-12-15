import type { MantineDemo } from "@mantinex/demo";
import { WebhookDeliveries, type WebhookDelivery } from "../WebhookDeliveries";

const code = `
import { WebhookDeliveries, type WebhookDelivery } from "mantine-saas-kit";

const deliveries: WebhookDelivery[] = [
	{ id: 1, event: "invoice.paid", status: "succeeded", responseStatus: 200, duration: 184, attempt: 1, sentAt: "2026-12-07T09:12:00Z" },
	{
		id: 2,
		event: "invoice.paid",
		status: "failed",
		responseStatus: 503,
		duration: 30000,
		attempt: 3,
		sentAt: "2026-12-07T08:58:00Z",
		nextRetryAt: "2026-12-07T16:58:00Z",
		request: { "type": "invoice.paid", "data": { "id": "in_1042", "amount": 4900 } },
		response: { "error": "503 Service Unavailable" },
	},
	{ id: 3, event: "customer.created", status: "pending", attempt: 1, sentAt: "2026-12-07T08:57:00Z" },
];

function Demo() {
	return (
		<WebhookDeliveries
			defaultValue={2}
			deliveries={deliveries}
			onReplay={() => new Promise((resolve) => setTimeout(resolve, 600))}
		/>
	);
}
`;

const deliveries: WebhookDelivery[] = [
	{
		id: 1,
		event: "invoice.paid",
		status: "succeeded",
		responseStatus: 200,
		duration: 184,
		attempt: 1,
		sentAt: "2026-12-07T09:12:00Z",
	},
	{
		id: 2,
		event: "invoice.paid",
		status: "failed",
		responseStatus: 503,
		duration: 30000,
		attempt: 3,
		sentAt: "2026-12-07T08:58:00Z",
		nextRetryAt: "2026-12-07T16:58:00Z",
		request: { type: "invoice.paid", data: { id: "in_1042", amount: 4900 } },
		response: { error: "503 Service Unavailable" },
	},
	{ id: 3, event: "customer.created", status: "pending", attempt: 1, sentAt: "2026-12-07T08:57:00Z" },
];

function Demo() {
	return (
		<WebhookDeliveries
			defaultValue={2}
			deliveries={deliveries}
			onReplay={() => new Promise((resolve) => setTimeout(resolve, 600))}
		/>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
