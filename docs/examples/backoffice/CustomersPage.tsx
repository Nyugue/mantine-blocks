import { Button, Stack, Text } from "@mantine/core";
import { IconDownload, IconPlus } from "@tabler/icons-react";
import {
	AsyncState,
	FilterBar,
	PageHeader,
	RelativeTime,
	useFilters,
	useFormatSettings,
	useRecordSelection,
} from "mantine-blocks";
import { formatCount } from "mantine-blocks/core";
import { ColumnsMenu, ExportDialog, RecordTable, useFieldColumns } from "mantine-blocks/datatable";
import { UrlViewScope } from "mantine-blocks/nuqs";
import { useResourceTable } from "mantine-blocks/refine";
import { Link, useNavigate } from "react-router";
import { customerFields } from "./customerFields";
import type { Customer } from "./data";

const customerForms = { one: "customer", other: "customers" };

const viewDefaults = { sort: { field: "createdAt", direction: "desc" as const }, pageSize: 25 };

export function meta() {
	return [{ title: "Customers | Back office example | Mantine blocks" }];
}

export default function CustomersPage() {
	return (
		<UrlViewScope urlKey="customers" fields={customerFields} defaultValue={viewDefaults}>
			<Customers />
		</UrlViewScope>
	);
}

function Customers() {
	const [{ locale }] = useFormatSettings();
	const { search, where } = useFilters();
	const navigate = useNavigate();
	const customers = useResourceTable<Customer>({ resource: "customers" });
	const selection = useRecordSelection({ records: customers.records, total: customers.total });

	const dataTable = useFieldColumns<Customer>(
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
					fetchMatching={customers.fetchMatching}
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
				{customers.total !== undefined && (
					<Text size="sm" c="dimmed">
						{formatCount(customers.total, customerForms, locale)}
					</Text>
				)}
				<ColumnsMenu dataTable={dataTable} />
			</FilterBar>

			<AsyncState
				error={customers.query.error}
				errorTitle="Couldn't load customers"
				onRetry={() => void customers.query.refetch()}
			>
				<RecordTable<Customer>
					withTableBorder
					borderRadius="md"
					highlightOnHover
					idAccessor="id"
					noRecordsText={search || where ? "No customers match these filters" : "No customers yet"}
					{...customers.props}
					{...dataTable}
					onRowClick={({ record }) => navigate(record.id)}
					{...selection.props}
				/>
			</AsyncState>
		</Stack>
	);
}
