import { Stack } from "@mantine/core";
import dayjs from "dayjs";
import {
	Dashboard,
	type DashboardMetric,
	type FilterState,
	filtersHref,
	PageHeader,
	Panel,
	ResourceTable,
	useFormatSettings,
} from "mantine-blocks";
import { type FieldDefinition, type FilterCondition, type FilterNode, withCondition } from "mantine-blocks/core";
import { useNavigate } from "react-router";
import { backend } from "./backend";
import { planOptions } from "./customerFields";
import type { Customer } from "./data";
import { anyTime, issued, signedUp } from "./period";

export function meta() {
	return [{ title: "Overview | Back office example | Mantine blocks" }];
}

const fields: FieldDefinition[] = [
	{ name: "period", label: "Period", type: "date", filterable: true },
	{ name: "plan", label: "Plan", type: "enum", options: planOptions, filterable: true },
];

const lastThirtyDays: FilterState = {
	search: "",
	where: { field: "period", operator: "within", value: { last: 30, unit: "day" } },
};

const paying: FilterCondition = { field: "status", operator: "isAnyOf", value: ["active", "past_due"] };
const pastDue: FilterCondition = { field: "status", operator: "isAnyOf", value: ["past_due"] };
const paid: FilterCondition = { field: "status", operator: "is", value: "paid" };

const customersPath = "/examples/backoffice/customers";

const latestFirst = { sort: { field: "createdAt", direction: "desc" as const }, pageSize: 5 };

const customers = async (where: FilterNode | undefined) => (await backend.customers.list({ where })).records;
const paidInvoices = async (where: FilterNode | undefined) =>
	(await backend.invoices.list({ where: withCondition(where, "status", paid) })).records;

const total = <Item,>(items: Item[], measure: (item: Item) => number) =>
	items.reduce((sum, item) => sum + measure(item), 0);

const stats: DashboardMetric[] = [
	{
		name: "mrr",
		label: "MRR",
		format: "money",
		currency: "EUR",
		query: async (where) =>
			total(await customers(withCondition(anyTime(where), "status", paying)), (customer) => customer.mrr),
		href: (where) =>
			filtersHref(customersPath, "customers", { where: withCondition(anyTime(where), "status", paying) }),
	},
	{
		name: "revenue",
		label: "Revenue",
		format: "money",
		currency: "EUR",
		compare: true,
		query: async (where) => total(await paidInvoices(issued(where)), (invoice) => invoice.amount),
	},
	{
		name: "new-customers",
		label: "New customers",
		compare: true,
		query: async (where) => (await customers(signedUp(where))).length,
		href: (where) => filtersHref(customersPath, "customers", { where: signedUp(where) }),
	},
	{
		name: "past-due",
		label: "Past due",
		query: async (where) => (await customers(withCondition(anyTime(where), "status", pastDue))).length,
		href: (where) =>
			filtersHref(customersPath, "customers", { where: withCondition(anyTime(where), "status", pastDue) }),
	},
];

function timeSeries<Item>(
	items: Item[],
	dateOf: (item: Item) => string,
	measure: (item: Item) => number,
	locale?: string,
) {
	if (items.length === 0) return [];

	const times = items.map((item) => Date.parse(dateOf(item)));
	const first = Math.min(...times);
	const last = Math.max(...times);
	const unit = last - first > 180 * 86_400_000 ? "month" : last - first > 45 * 86_400_000 ? "week" : "day";
	const label = new Intl.DateTimeFormat(
		locale,
		unit === "month" ? { month: "short", year: "2-digit" } : { month: "short", day: "numeric" },
	);

	const totals = new Map<number, number>();

	for (let time = dayjs(first).startOf(unit); !time.isAfter(last); time = time.add(1, unit))
		totals.set(time.valueOf(), 0);

	items.forEach((item, index) => {
		const bucket = dayjs(times[index]).startOf(unit).valueOf();
		totals.set(bucket, (totals.get(bucket) ?? 0) + measure(item));
	});

	return [...totals].map(([time, value]) => ({ date: label.format(time), value }));
}

export default function OverviewPage() {
	const [{ locale }] = useFormatSettings();
	const navigate = useNavigate();

	const charts: DashboardMetric[] = [
		{
			name: "revenue-by-day",
			label: "Revenue",
			description: "Paid invoices",
			type: "bar",
			format: "money",
			currency: "EUR",
			dataKey: "date",
			query: async (where) =>
				timeSeries(
					await paidInvoices(issued(where)),
					(invoice) => invoice.issuedAt,
					(invoice) => invoice.amount,
					locale,
				),
		},
		{
			name: "new-customers-by-day",
			label: "New customers",
			description: "By the day they signed up",
			type: "bar",
			dataKey: "date",
			query: async (where) =>
				timeSeries(
					await customers(signedUp(where)),
					(customer) => customer.createdAt,
					() => 1,
					locale,
				),
			href: (where) => filtersHref(customersPath, "customers", { where: signedUp(where) }),
		},
	];

	return (
		<Stack gap="lg">
			<PageHeader title="Overview" />
			<Dashboard fields={fields} metrics={[...stats, ...charts]} urlKey="overview" defaultValue={lastThirtyDays}>
				<Panel title="Latest signups" description="Customers who signed up in the period">
					<ResourceTable<Customer>
						resource="customers"
						urlKey="signups"
						defaultView={latestFirst}
						withFilterBar={false}
						columns={["name", "status", "plan", "mrr", "createdAt"]}
						errorTitle="Couldn't load customers"
						noRecordsText="No one signed up in this period"
						highlightOnHover
						onRowClick={({ record }) => navigate(`${customersPath}/${record.id}`)}
					/>
				</Panel>
			</Dashboard>
		</Stack>
	);
}
