import { Center, DataList, Grid, Loader, Stack, Text } from "@mantine/core";
import { useList, useOne, useUpdate } from "@refinedev/core";
import { IconCalendarPlus, IconSend, IconX } from "@tabler/icons-react";
import {
	AsyncState,
	CopyableText,
	DateText,
	MoneyText,
	PageHeader,
	Panel,
	RelativeTime,
	StatusBadge,
	UserChip,
} from "mantine-blocks";
import { InvoicesTable } from "mantine-blocks/datatable";
import type { ReactNode } from "react";
import { useParams } from "react-router";
import { countryOptions } from "./customerFields";
import { type Customer, customerStatuses, type Invoice, invoiceStatuses, plans, type Staff } from "./data";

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

function CustomerDetails({ customer }: { customer: Customer }) {
	const { result: invoices, query: invoicesQuery } = useList<Invoice>({
		resource: "invoices",
		pagination: { mode: "off" },
		sorters: [{ field: "issuedAt", order: "desc" }],
		meta: { where: { field: "customerId", operator: "is", value: customer.id } },
	});
	const { result: staff } = useList<Staff>({ resource: "staff", pagination: { mode: "off" } });
	const { mutateAsync: update } = useUpdate<Customer>();

	const owner = staff.data.find((member) => member.id === customer.ownerId);
	const plan = plans[customer.plan];
	const save = (values: Partial<Customer>) => update({ resource: "customers", id: customer.id, values });

	return (
		<Stack gap="lg">
			<PageHeader
				breadcrumbs={[{ label: "Customers", href: "/examples/backoffice/customers" }, { label: customer.name }]}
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
					{
						id: "cancel-subscription",
						label: "Cancel subscription",
						icon: <IconX size="1em" />,
						tone: "danger",
						confirm: `${customer.name} keeps access until the end of the period, then loses it.`,
						disabledReason: customer.status === "canceled" ? "It's already canceled" : undefined,
						run: () => save({ status: "canceled", mrr: 0, trialEndsAt: null }),
					},
					{
						id: "extend-trial",
						label: "Extend trial",
						icon: <IconCalendarPlus size="1em" />,
						disabledReason: customer.status === "trialing" ? undefined : "Only trials can be extended",
						run: () => save({ trialEndsAt: new Date(Date.parse(customer.trialEndsAt ?? "") + 14 * day).toISOString() }),
					},
					{
						id: "send-statement",
						label: "Send statement",
						icon: <IconSend size="1em" />,
						run: () => save({ lastStatementAt: new Date().toISOString() }),
					},
				]}
			/>

			<Grid type="container" breakpoints={{ xs: "30em", sm: "40em", md: "56em", lg: "70em", xl: "90em" }}>
				<Grid.Col span={{ base: 12, md: 8 }}>
					<Panel title="Invoices" bodyPadding={0}>
						<InvoicesTable
							invoices={invoices.data}
							statusLabels={invoiceStatuses}
							fetching={invoicesQuery.isFetching}
							noRecordsText="No invoices yet"
							minHeight={invoices.data.length === 0 ? 160 : undefined}
						/>
					</Panel>
				</Grid.Col>

				<Grid.Col span={{ base: 12, md: 4 }}>
					<Panel title="Details">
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
					</Panel>
				</Grid.Col>
			</Grid>
		</Stack>
	);
}
