import { Button, Stack, Text } from "@mantine/core";
import { IconDownload, IconPlus } from "@tabler/icons-react";
import {
	ExportDialog,
	type FilterBarProps,
	PageHeader,
	RelativeTime,
	ResourceTable,
	useFormatSettings,
} from "mantine-blocks";
import { formatCount } from "mantine-blocks/core";
import { Link, useNavigate } from "react-router";
import type { Customer } from "./data";

const customerForms = { one: "customer", other: "customers" };

const viewDefaults = { sort: { field: "createdAt", direction: "desc" as const }, pageSize: 25 };

const filterBar: FilterBarProps = { searchPlaceholder: "Search customers", searchShortcut: "/", withAdvanced: true };

export function meta() {
	return [{ title: "Customers | Back office example | Mantine blocks" }];
}

export default function CustomersPage() {
	const [{ locale }] = useFormatSettings();
	const navigate = useNavigate();

	return (
		<Stack gap="md">
			<PageHeader title="Customers">
				<Button component={Link} to="new" leftSection={<IconPlus size="1em" aria-hidden />}>
					New customer
				</Button>
			</PageHeader>

			<ResourceTable<Customer>
				resource="customers"
				defaultView={viewDefaults}
				storeColumnsKey="backoffice-customers"
				filterBarProps={filterBar}
				columns={[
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
				]}
				toolbar={({ dataTable, selection, total, fetchMatching }) => (
					<>
						{total !== undefined && (
							<Text size="sm" c="dimmed">
								{formatCount(total, customerForms, locale)}
							</Text>
						)}
						<ExportDialog
							dataTable={dataTable}
							selection={selection}
							fileName="customers"
							title={(count) => `Export ${formatCount(count, customerForms, locale)}`}
							fetchMatching={fetchMatching}
						>
							<Button variant="default" size="xs" leftSection={<IconDownload size="1em" aria-hidden />}>
								Export
							</Button>
						</ExportDialog>
					</>
				)}
				errorTitle="Couldn't load customers"
				noRecordsText="No customers yet"
				noMatchText="No customers match these filters"
				withTableBorder
				borderRadius="md"
				highlightOnHover
				onRowClick={({ record }) => navigate(record.id)}
			/>
		</Stack>
	);
}
