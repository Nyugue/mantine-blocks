import { Stack, Text } from "@mantine/core";
import { useList } from "@refinedev/core";
import {
	AsyncState,
	FilterBar,
	FilterScope,
	PageHeader,
	useFilters,
	useFormatSettings,
	type ViewControls,
} from "mantine-blocks";
import { type FieldDefinition, formatCount } from "mantine-blocks/core";
import { AuditLog } from "mantine-blocks/datatable";
import { useUrlViewState } from "mantine-blocks/nuqs";
import { useResourceTable } from "mantine-blocks/refine";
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
	const { result: staff } = useList<Staff>({ resource: "staff", pagination: { mode: "off" } });

	const fields = useMemo(
		(): FieldDefinition[] => [
			{ name: "at", label: "Date", type: "datetime" },
			{
				name: "actorId",
				label: "Actor",
				type: "relation",
				options: [
					...staff.data.map(({ id, name }) => ({ value: id, label: name })),
					{ value: "billing", label: "Billing job" },
				],
			},
			{ name: "action", label: "Action", type: "enum", options: actionOptions },
		],
		[staff.data],
	);

	return (
		<FilterScope fields={fields} {...view.scope}>
			<Events table={view.table} staff={staff.data} />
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
					minHeight={events.records.length === 0 ? 240 : undefined}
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
