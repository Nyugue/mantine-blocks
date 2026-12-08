import { Grid, Stack, Text, Title } from "@mantine/core";
import {
	ActivityTimeline,
	AsyncState,
	CopyableText,
	DateText,
	InvoicesTable,
	RecordDetails,
	RelativeTime,
	ResourcePage,
	useResourceList,
} from "mantine-blocks";
import type { ReactNode } from "react";
import { useParams } from "react-router";
import { activityItem } from "./auditEvents";
import { type AuditEntry, type Customer, type Invoice, invoiceStatuses, plans, type Staff } from "./data";

export function meta() {
	return [{ title: "Customer | Back office example | Mantine blocks" }];
}

export default function CustomerPage() {
	const { id = "" } = useParams();

	return (
		<ResourcePage<Customer>
			resource="customers"
			id={id}
			errorTitle="Couldn't load this customer"
			description={(customer) => (
				<>
					{plans[customer.plan].label} plan · Customer since <DateText value={customer.createdAt} />
				</>
			)}
		>
			{(customer) => <CustomerDetails customer={customer} />}
		</ResourcePage>
	);
}

function Section({ title, children }: { title: string; children: ReactNode }) {
	return (
		<Stack component="section" gap="sm">
			<Title order={2} size="h5">
				{title}
			</Title>
			{children}
		</Stack>
	);
}

function CustomerDetails({ customer }: { customer: Customer }) {
	const { records: invoices, query: invoicesQuery } = useResourceList<Invoice>({
		resource: "invoices",
		where: { field: "customerId", operator: "is", value: customer.id },
		sort: { field: "issuedAt", direction: "desc" },
	});
	const { records: history, query: historyQuery } = useResourceList<AuditEntry>({
		resource: "auditEvents",
		where: { field: "customerId", operator: "is", value: customer.id },
		sort: { field: "at", direction: "desc" },
	});
	const { records: staff } = useResourceList<Staff>({ resource: "staff" });

	const plan = plans[customer.plan];

	return (
		<Grid type="container" gap="xl" breakpoints={{ xs: "30em", sm: "40em", md: "56em", lg: "70em", xl: "90em" }}>
			<Grid.Col span={{ base: 12, md: 8 }}>
				<Stack gap="xl">
					<Section title="Invoices">
						<AsyncState
							loading={invoicesQuery.isPending}
							error={invoicesQuery.error}
							onRetry={() => void invoicesQuery.refetch()}
						>
							{invoices.length === 0 ? (
								<Text size="sm" c="dimmed">
									No invoices yet
								</Text>
							) : (
								<InvoicesTable invoices={invoices} statusLabels={invoiceStatuses} fetching={invoicesQuery.isFetching} />
							)}
						</AsyncState>
					</Section>

					<Section title="History">
						<AsyncState
							loading={historyQuery.isPending}
							error={historyQuery.error}
							onRetry={() => void historyQuery.refetch()}
						>
							{history.length === 0 ? (
								<Text size="sm" c="dimmed">
									Nothing changed yet
								</Text>
							) : (
								<ActivityTimeline items={history.map((entry) => activityItem(entry, staff))} />
							)}
						</AsyncState>
					</Section>
				</Stack>
			</Grid.Col>

			<Grid.Col span={{ base: 12, md: 4 }}>
				<Stack component="section" gap="sm">
					<Title order={2} fz="sm" fw={500} c="dimmed">
						Details
					</Title>
					<RecordDetails fields={["mrr", "country", "ownerId", "taxExempt", "taxCertificate"]}>
						<RecordDetails.Item label="Billing email">
							<CopyableText value={customer.email} />
						</RecordDetails.Item>
						<RecordDetails.Item label="Plan">
							{plan.label}, {customer.seats} seats
						</RecordDetails.Item>
						<RecordDetails.Item label="Trial ends">
							{customer.trialEndsAt && <DateText value={customer.trialEndsAt} />}
						</RecordDetails.Item>
						<RecordDetails.Item label="Last seen">
							<RelativeTime value={customer.lastSeenAt} />
						</RecordDetails.Item>
						<RecordDetails.Item label="Last statement">
							{customer.lastStatementAt ? (
								<RelativeTime value={customer.lastStatementAt} />
							) : (
								<Text span c="dimmed" inherit>
									Never
								</Text>
							)}
						</RecordDetails.Item>
					</RecordDetails>
				</Stack>
			</Grid.Col>
		</Grid>
	);
}
