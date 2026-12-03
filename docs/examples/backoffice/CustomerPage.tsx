import { Center, DataList, Grid, Loader, Stack, Text, Title } from "@mantine/core";
import { useInvalidate, useList, useOne, useUpdate } from "@refinedev/core";
import { IconCalendarPlus, IconPencil, IconSend, IconX } from "@tabler/icons-react";
import {
	ActivityTimeline,
	AsyncState,
	CopyableText,
	DateText,
	MoneyText,
	PageHeader,
	RelativeTime,
	StatusBadge,
	UserChip,
} from "mantine-blocks";
import { InvoicesTable } from "mantine-blocks/datatable";
import type { ReactNode } from "react";
import { useNavigate, useParams } from "react-router";
import { activityItem } from "./auditEvents";
import { countryOptions } from "./customerFields";
import {
	type AuditAction,
	type AuditEntry,
	type Customer,
	customerStatuses,
	type Invoice,
	invoiceStatuses,
	plans,
	type Staff,
} from "./data";

const day = 24 * 60 * 60 * 1000;

export function meta() {
	return [{ title: "Customer | Back office example | Mantine blocks" }];
}

export default function CustomerPage() {
	const { id = "" } = useParams();
	const { result: customer, query } = useOne<Customer>({ resource: "customers", id });

	if (!customer)
		return (
			<AsyncState error={query.error} errorTitle="Couldn't load this customer" onRetry={() => void query.refetch()}>
				<Center h={240}>
					<Loader />
				</Center>
			</AsyncState>
		);

	return <CustomerDetails customer={customer} />;
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
	return (
		<DataList.Item>
			<DataList.ItemLabel>{label}</DataList.ItemLabel>
			<DataList.ItemValue>{children}</DataList.ItemValue>
		</DataList.Item>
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
	const { result: invoices, query: invoicesQuery } = useList<Invoice>({
		resource: "invoices",
		pagination: { mode: "off" },
		sorters: [{ field: "issuedAt", order: "desc" }],
		meta: { where: { field: "customerId", operator: "is", value: customer.id } },
	});
	const { result: history, query: historyQuery } = useList<AuditEntry>({
		resource: "auditEvents",
		pagination: { mode: "off" },
		sorters: [{ field: "at", order: "desc" }],
		meta: { where: { field: "customerId", operator: "is", value: customer.id } },
	});
	const { result: staff } = useList<Staff>({ resource: "staff", pagination: { mode: "off" } });
	const { mutateAsync: update } = useUpdate<Customer>();
	const invalidate = useInvalidate();
	const navigate = useNavigate();

	const owner = staff.data.find((member) => member.id === customer.ownerId);
	const plan = plans[customer.plan];

	const save = async (action: AuditAction, values: Partial<Customer>) => {
		await update({ resource: "customers", id: customer.id, values, meta: { action } });
		void invalidate({ resource: "auditEvents", invalidates: ["list"] });
	};

	return (
		<Stack gap="lg">
			<PageHeader
				title={customer.name}
				status={
					<StatusBadge namespace="customer" value={customer.status}>
						{customerStatuses[customer.status]}
					</StatusBadge>
				}
				description={
					<>
						<CopyableText value={customer.id} size="xs" monospace /> · {plan.label} plan · Customer since{" "}
						<DateText value={customer.createdAt} />
					</>
				}
				actions={[
					{ id: "edit-customer", label: "Edit", icon: <IconPencil size="1em" />, run: () => navigate("edit") },
					{
						id: "cancel-subscription",
						label: "Cancel subscription",
						icon: <IconX size="1em" />,
						tone: "danger",
						confirm: `${customer.name} keeps access until the end of the period, then loses it.`,
						disabledReason: customer.status === "canceled" ? "It's already canceled" : undefined,
						run: () => save("subscription.canceled", { status: "canceled", mrr: 0, trialEndsAt: null }),
					},
					{
						id: "extend-trial",
						label: "Extend trial",
						icon: <IconCalendarPlus size="1em" />,
						disabledReason: customer.status === "trialing" ? undefined : "Only trials can be extended",
						run: () =>
							save("trial.extended", {
								trialEndsAt: new Date(Date.parse(customer.trialEndsAt ?? "") + 14 * day).toISOString(),
							}),
					},
					{
						id: "send-statement",
						label: "Send statement",
						icon: <IconSend size="1em" />,
						run: () => save("statement.sent", { lastStatementAt: new Date().toISOString() }),
					},
				]}
			/>

			<Grid type="container" gap="xl" breakpoints={{ xs: "30em", sm: "40em", md: "56em", lg: "70em", xl: "90em" }}>
				<Grid.Col span={{ base: 12, md: 8 }}>
					<Stack gap="xl">
						<Section title="Invoices">
							<AsyncState
								loading={invoicesQuery.isPending}
								error={invoicesQuery.error}
								onRetry={() => void invoicesQuery.refetch()}
							>
								{invoices.data.length === 0 ? (
									<Text size="sm" c="dimmed">
										No invoices yet
									</Text>
								) : (
									<InvoicesTable
										invoices={invoices.data}
										statusLabels={invoiceStatuses}
										fetching={invoicesQuery.isFetching}
									/>
								)}
							</AsyncState>
						</Section>

						<Section title="History">
							<AsyncState
								loading={historyQuery.isPending}
								error={historyQuery.error}
								onRetry={() => void historyQuery.refetch()}
							>
								{history.data.length === 0 ? (
									<Text size="sm" c="dimmed">
										Nothing changed yet
									</Text>
								) : (
									<ActivityTimeline items={history.data.map((entry) => activityItem(entry, staff.data))} />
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
						<DataList>
							<Detail label="Billing email">
								<CopyableText value={customer.email} />
							</Detail>
							<Detail label="Country">
								{countryOptions.find((option) => option.value === customer.country)?.label}
							</Detail>
							<Detail label="Plan">
								{plan.label}, {customer.seats} seats
							</Detail>
							<Detail label="MRR">
								<MoneyText amount={customer.mrr} currency="EUR" />
							</Detail>
							{customer.trialEndsAt && (
								<Detail label="Trial ends">
									<DateText value={customer.trialEndsAt} />
								</Detail>
							)}
							<Detail label="Owner">{owner ? <UserChip user={owner} /> : "—"}</Detail>
							<Detail label="Last seen">
								<RelativeTime value={customer.lastSeenAt} />
							</Detail>
							<Detail label="Last statement">
								{customer.lastStatementAt ? (
									<RelativeTime value={customer.lastStatementAt} />
								) : (
									<Text span c="dimmed" inherit>
										Never
									</Text>
								)}
							</Detail>
						</DataList>
					</Stack>
				</Grid.Col>
			</Grid>
		</Stack>
	);
}
