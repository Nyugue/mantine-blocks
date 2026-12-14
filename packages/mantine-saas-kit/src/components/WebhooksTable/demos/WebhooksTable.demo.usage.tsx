import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { type WebhookEndpoint, WebhooksTable } from "../WebhooksTable";

const code = `
import { useState } from "react";
import { type WebhookEndpoint, WebhooksTable } from "mantine-saas-kit";

const initial: WebhookEndpoint[] = [
	{
		id: "we_1",
		name: "Accounting sync",
		url: "https://hooks.acme.example/accounting",
		events: ["invoice.paid"],
		enabled: true,
		lastDeliveryAt: "2026-12-07T09:12:00Z",
		lastStatus: "succeeded",
	},
	{
		id: "we_2",
		url: "https://crm.acme.example/webhooks/customers",
		events: ["customer.created", "invoice.paid"],
		enabled: false,
		lastDeliveryAt: "2026-12-05T17:40:00Z",
		lastStatus: "failed",
	},
];

function Demo() {
	const [endpoints, setEndpoints] = useState(initial);

	return (
		<WebhooksTable
			withTableBorder
			endpoints={endpoints}
			onToggle={(endpoint, enabled) =>
				setEndpoints((current) => current.map((item) => (item.id === endpoint.id ? { ...item, enabled } : item)))
			}
			onRemove={(endpoint) => setEndpoints((current) => current.filter((item) => item.id !== endpoint.id))}
		/>
	);
}
`;

const initial: WebhookEndpoint[] = [
	{
		id: "we_1",
		name: "Accounting sync",
		url: "https://hooks.acme.example/accounting",
		events: ["invoice.paid"],
		enabled: true,
		lastDeliveryAt: "2026-12-07T09:12:00Z",
		lastStatus: "succeeded",
	},
	{
		id: "we_2",
		url: "https://crm.acme.example/webhooks/customers",
		events: ["customer.created", "invoice.paid"],
		enabled: false,
		lastDeliveryAt: "2026-12-05T17:40:00Z",
		lastStatus: "failed",
	},
];

function Demo() {
	const [endpoints, setEndpoints] = useState(initial);

	return (
		<WebhooksTable
			withTableBorder
			endpoints={endpoints}
			onToggle={(endpoint, enabled) =>
				setEndpoints((current) => current.map((item) => (item.id === endpoint.id ? { ...item, enabled } : item)))
			}
			onRemove={(endpoint) => setEndpoints((current) => current.filter((item) => item.id !== endpoint.id))}
		/>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
