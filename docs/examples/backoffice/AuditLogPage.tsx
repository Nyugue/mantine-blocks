import { Stack, Text } from "@mantine/core";
import {
	AsyncState,
	AuditLog,
	FilterBar,
	FilterScope,
	PageHeader,
	useFilters,
	useFormatSettings,
	useResourceList,
	useResourceTable,
	useUrlViewState,
	type ViewControls,
} from "mantine-blocks";
import { type FieldDefinition, formatCount } from "mantine-blocks/core";
import { useMemo } from "react";
import { auditEvent } from "./auditEvents";
import { type AuditEntry, auditActions, type Staff } from "./data";

const eventForms = { one: "event", other: "events" };

const actionOptions = Object.entries(auditActions).map(([value, label]) => ({ value, label }));

const viewDefaults = { pageSize: 25 };

const newestFirst = { field: "at", direction: "desc" } as const;

export function meta() {
	return [{ title: "Audit log | Back office example | Mantine blocks" }];
}

export default function AuditLogPage() {
	const view = useUrlViewState("audit", viewDefaults);
	const { records: staff } = useResourceList<Staff>({ resource: "staff" });

	const fields = useMemo(
		(): FieldDefinition[] => [
			{ name: "at", label: "Date", type: "datetime", filterable: true },
			{
				name: "actorId",
				label: "Actor",
				type: "relation",
				filterable: true,
				options: [
					...staff.map(({ id, name }) => ({ value: id, label: name })),
					{ value: "billing", label: "Billing job" },
				],
			},
			{ name: "action", label: "Action", type: "enum", options: actionOptions, filterable: true },
		],
		[staff],
	);

	return (
		<FilterScope fields={fields} {...view.scope}>
			<Events table={view.table} staff={staff} />
		</FilterScope>
	);
}

function Events({ table, staff }: { table: ViewControls["table"]; staff: Staff[] }) {
	const [{ locale }] = useFormatSettings();
	const { search, where } = useFilters();
	const events = useResourceTable<AuditEntry>({ resource: "auditEvents", table: { ...table, sort: newestFirst } });

	return (
		<Stack gap="md">
			<PageHeader title="Audit log" description="What staff and the billing job changed on customer accounts" />

			<FilterBar searchPlaceholder="Search customers" searchShortcut="/">
				{events.total !== undefined && (
					<Text size="sm" c="dimmed">
						{formatCount(events.total, eventForms, locale)}
					</Text>
				)}
			</FilterBar>

			<AsyncState
				error={events.query.error}
				errorTitle="Couldn't load the audit log"
				onRetry={() => void events.query.refetch()}
			>
				<AuditLog
					withTableBorder
					borderRadius="md"
					events={events.records.map((entry) => auditEvent(entry, staff))}
					fetching={events.query.isFetching}
					noRecordsText={search || where ? "No events match these filters" : "No events yet"}
					totalRecords={events.total ?? 0}
					{...table.props}
				/>
			</AsyncState>
		</Stack>
	);
}
