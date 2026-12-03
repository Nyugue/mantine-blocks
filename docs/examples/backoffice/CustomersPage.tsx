import { Button, Stack, Text } from "@mantine/core";
import { useDataProvider, useList } from "@refinedev/core";
import { IconDownload, IconPlus } from "@tabler/icons-react";
import {
	AsyncState,
	FilterBar,
	FilterScope,
	PageHeader,
	RelativeTime,
	useFilters,
	useFormatSettings,
	useRecordSelection,
	type ViewControls,
} from "mantine-blocks";
import { formatCount } from "mantine-blocks/core";
import { ColumnsMenu, ExportDialog, RecordTable, useFieldColumns } from "mantine-blocks/datatable";
import { useUrlViewState } from "mantine-blocks/nuqs";
import { toCrudFilters } from "mantine-blocks/refine";
import { Link, useNavigate } from "react-router";
import { useCustomerFields } from "./customerFields";
import type { Customer, Staff } from "./data";

const customerForms = { one: "customer", other: "customers" };

const viewDefaults = { sort: { field: "createdAt", direction: "desc" as const }, pageSize: 25 };

export function meta() {
	return [{ title: "Customers | Back office example | Mantine blocks" }];
}

export default function CustomersPage() {
	const view = useUrlViewState("customers", viewDefaults);
	const { result: staff } = useList<Staff>({ resource: "staff", pagination: { mode: "off" } });
	const fields = useCustomerFields(staff.data);

	return (
		<FilterScope fields={fields} {...view.scope}>
			<Customers view={view} />
		</FilterScope>
	);
}

function Customers({ view }: { view: ViewControls }) {
	const { table } = view;
	const [{ locale, timeZone }] = useFormatSettings();
	const { search, where } = useFilters();
	const navigate = useNavigate();
	const dataProvider = useDataProvider();
	const sorters = table.sort ? [{ field: table.sort.field, order: table.sort.direction }] : [];

	const { query, result } = useList<Customer>({
		resource: "customers",
		pagination: { currentPage: table.page, pageSize: table.pageSize },
		sorters,
		filters: toCrudFilters(where, { timeZone }),
		meta: { search },
	});

	const selection = useRecordSelection({ records: result.data, total: result.total });

	const dataTable = useFieldColumns<Customer>(
		table,
		[
			{
				field: "name",
				toggleable: false,
				render: (customer) => (
					<div>
						<Text size="sm" fw={500}>
							{customer.name}
						</Text>
						<Text size="xs" c="dimmed">
							{customer.email}
						</Text>
					</div>
				),
			},
			"status",
			"plan",
			"mrr",
			"seats",
			"country",
			"ownerId",
			{ field: "lastSeenAt", render: (customer) => <RelativeTime value={customer.lastSeenAt} size="sm" /> },
			"createdAt",
		],
		{ storeColumnsKey: "backoffice-customers" },
	);

	return (
		<Stack gap="md">
			<PageHeader title="Customers">
				<ExportDialog
					dataTable={dataTable}
					selection={selection}
					fileName="customers"
					title={(count) => `Export ${formatCount(count, customerForms, locale)}`}
					fetchMatching={async (matching) => {
						const { data } = await dataProvider().getList<Customer>({
							resource: "customers",
							pagination: { mode: "off" },
							sorters,
							filters: toCrudFilters(matching.where, { timeZone }),
							meta: { search: matching.search },
						});

						return data;
					}}
				>
					<Button variant="default" leftSection={<IconDownload size="1em" aria-hidden />}>
						Export
					</Button>
				</ExportDialog>
				<Button component={Link} to="new" leftSection={<IconPlus size="1em" aria-hidden />}>
					New customer
				</Button>
			</PageHeader>

			<FilterBar searchPlaceholder="Search customers" searchShortcut="/" withAdvanced>
				{result.total !== undefined && (
					<Text size="sm" c="dimmed">
						{formatCount(result.total, customerForms, locale)}
					</Text>
				)}
				<ColumnsMenu dataTable={dataTable} />
			</FilterBar>

			<AsyncState error={query.error} errorTitle="Couldn't load customers" onRetry={() => void query.refetch()}>
				<RecordTable<Customer>
					withTableBorder
					borderRadius="md"
					highlightOnHover
					minHeight={result.data.length === 0 ? 240 : undefined}
					idAccessor="id"
					records={result.data}
					fetching={query.isFetching}
					noRecordsText={search || where ? "No customers match these filters" : "No customers yet"}
					{...dataTable}
					totalRecords={result.total ?? 0}
					onRowClick={({ record }) => navigate(record.id)}
					{...selection.props}
				/>
			</AsyncState>
		</Stack>
	);
}
