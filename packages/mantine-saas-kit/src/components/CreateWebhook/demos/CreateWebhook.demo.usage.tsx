import type { MantineDemo } from "@mantinex/demo";
import { CreateWebhook } from "../CreateWebhook";

const code = `
import { CreateWebhook } from "mantine-saas-kit";

const eventTypes = [
	{ value: "invoice.paid", description: "A payment settles an invoice" },
	{ value: "invoice.failed", description: "A charge is refused" },
	{ value: "customer.created" },
];

function Demo() {
	return (
		<CreateWebhook
			eventTypes={eventTypes}
			onCreate={async () => {
				await new Promise((resolve) => setTimeout(resolve, 600));

				return { secret: "whsec_8f2KqLmN0pQrStUv51Hx" };
			}}
		/>
	);
}
`;

const eventTypes = [
	{ value: "invoice.paid", description: "A payment settles an invoice" },
	{ value: "invoice.failed", description: "A charge is refused" },
	{ value: "customer.created" },
];

function Demo() {
	return (
		<CreateWebhook
			eventTypes={eventTypes}
			onCreate={async () => {
				await new Promise((resolve) => setTimeout(resolve, 600));

				return { secret: "whsec_8f2KqLmN0pQrStUv51Hx" };
			}}
		/>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
