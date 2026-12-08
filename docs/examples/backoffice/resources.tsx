import { IconBuildingStore, IconCalendarPlus, IconPencil, IconSend, IconX } from "@tabler/icons-react";
import { defineResource } from "mantine-blocks";
import { backend } from "./backend";
import { customerFields } from "./customerFields";
import type { AuditAction, AuditEntry, Customer, Invoice, Staff } from "./data";
import { signedUp } from "./period";

const day = 24 * 60 * 60 * 1000;

const change = (customer: Customer, action: AuditAction, values: Partial<Customer>) =>
	backend.customers.update(customer.id, values, action);

export const customerPage = (id: string) => `/examples/backoffice/customers/${id}`;

export const resources = [
	defineResource<Customer>({
		name: "customers",
		label: "Customers",
		icon: <IconBuildingStore size="1em" />,
		idPattern: "cus_",
		title: "name",
		status: "status",
		search: ["name", "email", "id"],
		fields: customerFields,
		show: customerPage,
		data: {
			...backend.customers,
			list: (request) => backend.customers.list({ ...request, where: signedUp(request.where) }),
			update: (id, values) => backend.customers.update(id, values),
		},
		actions: {
			edit: {
				label: "Edit",
				icon: <IconPencil size="1em" />,
				href: (customer) => `${customerPage(customer.id)}/edit`,
			},
			cancelSubscription: {
				label: "Cancel subscription",
				icon: <IconX size="1em" />,
				tone: "danger",
				confirm: (customer) => `${customer.name} keeps access until the end of the period, then loses it.`,
				disabledReason: (customer) => customer.status === "canceled" && "It's already canceled",
				invalidates: ["auditEvents"],
				successMessage: "Subscription canceled",
				run: (customer) => change(customer, "subscription.canceled", { status: "canceled", mrr: 0, trialEndsAt: null }),
			},
			extendTrial: {
				label: "Extend trial",
				icon: <IconCalendarPlus size="1em" />,
				disabledReason: (customer) => customer.status !== "trialing" && "Only trials can be extended",
				invalidates: ["auditEvents"],
				fields: [{ name: "days", label: "Days to add", type: "number" }],
				defaultValues: { days: 14 },
				successMessage: (_customer, { days }) => `Trial extended by ${days} days`,
				run: (customer, { days }) =>
					change(customer, "trial.extended", {
						trialEndsAt: new Date(Date.parse(customer.trialEndsAt ?? "") + days * day).toISOString(),
					}),
			},
			sendStatement: {
				label: "Send statement",
				icon: <IconSend size="1em" />,
				invalidates: ["auditEvents"],
				successMessage: "Statement sent",
				run: (customer) => change(customer, "statement.sent", { lastStatementAt: new Date().toISOString() }),
			},
		},
	}),
	defineResource<Invoice>({
		name: "invoices",
		data: backend.invoices,
	}),
	defineResource<AuditEntry>({
		name: "auditEvents",
		search: ["customerName"],
		data: backend.auditEvents,
	}),
	defineResource<Staff>({
		name: "staff",
		title: "name",
		search: ["name", "email"],
		data: backend.staff,
	}),
];
