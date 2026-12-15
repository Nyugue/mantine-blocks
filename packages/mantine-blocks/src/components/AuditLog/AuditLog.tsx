import { ActionIcon, Box, type Factory, factory, Text, useProps, VisuallyHidden } from "@mantine/core";
import { IconChevronDown, IconChevronRight } from "@tabler/icons-react";
import { type ReactNode, useState } from "react";
import type { FieldDefinition } from "../../core/filters";
import { type DateLike, formatNumber } from "../../core/format";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { DateText } from "../DateText/DateText";
import { type DiffChange, DiffView } from "../DiffView/DiffView";
import { RecordTable, type RecordTableProps } from "../RecordTable/RecordTable";
import { UserChip, type UserChipUser } from "../UserChip/UserChip";

export interface AuditEvent {
	id: string | number;
	at: DateLike;
	actor: UserChipUser;
	/** What the actor did, such as "Canceled the subscription" */
	action: ReactNode;
	/** What they did it to, such as a link to the record */
	target?: ReactNode;
	/** Where it came from, such as an IP address */
	source?: ReactNode;
	/** Shown in a DiffView when the row opens */
	changes?: DiffChange[];
}

export type AuditLogProps = Omit<
	RecordTableProps<AuditEvent>,
	| "columns"
	| "records"
	| "rowActions"
	| "errorMessage"
	| "rowExpansion"
	| "idAccessor"
	| "renderDetails"
	| "detailsTitle"
> & {
	/** Newest first */
	events: AuditEvent[];
	/** The fields that name the events' `changes` and show their values */
	fields?: FieldDefinition[];
	/** @default "Date" */
	dateLabel?: string;
	/** @default "Actor" */
	actorLabel?: string;
	/** @default "Action" */
	actionLabel?: string;
	/** @default "Target" */
	targetLabel?: string;
	/** @default "Source" */
	sourceLabel?: string;
	/** Accessible name of the column that opens a row on its changes @default "Changes" */
	changesLabel?: string;
	/** Accessible name of the button that opens a row on its changes @default (count, formatted) => count === 1 ? "Show the change" : `Show ${formatted} changes` */
	showChangesLabel?: (count: number, formatted: string) => string;
};

export type AuditLogFactory = Factory<{
	props: AuditLogProps;
	ref: HTMLTableElement;
}>;

const defaultProps = {
	dateLabel: "Date",
	actorLabel: "Actor",
	actionLabel: "Action",
	targetLabel: "Target",
	sourceLabel: "Source",
	changesLabel: "Changes",
	showChangesLabel: (count: number, formatted: string) =>
		count === 1 ? "Show the change" : `Show ${formatted} changes`,
} satisfies Partial<AuditLogProps>;

const changeCount = (event: AuditEvent) => event.changes?.length ?? 0;

export const AuditLog = factory<AuditLogFactory>((_props) => {
	"use memo";

	const {
		events,
		fields,
		dateLabel,
		actorLabel,
		actionLabel,
		targetLabel,
		sourceLabel,
		changesLabel,
		showChangesLabel,
		...others
	} = useProps("AuditLog", defaultProps, _props);

	const [expanded, setExpanded] = useState<unknown[]>([]);

	const [{ locale }] = useFormatSettings();

	const toggle = (id: AuditEvent["id"]) =>
		setExpanded((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));

	return (
		<RecordTable<AuditEvent>
			{...(others as object)}
			records={events}
			columns={[
				{
					accessor: "changes",
					title: <VisuallyHidden>{changesLabel}</VisuallyHidden>,
					hidden: events.every((event) => changeCount(event) === 0),
					render: (event) => {
						const count = changeCount(event);
						const open = expanded.includes(event.id);

						if (count === 0) {
							return null;
						}

						return (
							<ActionIcon
								variant="subtle"
								color="neutral"
								aria-label={showChangesLabel(count, formatNumber(count, { locale }))}
								aria-expanded={open}
								onClick={(click) => {
									click.stopPropagation();
									toggle(event.id);
								}}
							>
								{open ? <IconChevronDown size="1em" aria-hidden /> : <IconChevronRight size="1em" aria-hidden />}
							</ActionIcon>
						);
					},
				},
				{ accessor: "at", title: dateLabel, render: (event) => <DateText value={event.at} format="datetime" /> },
				{ accessor: "actor", title: actorLabel, render: (event) => <UserChip user={event.actor} /> },
				{ accessor: "action", title: actionLabel, render: (event) => event.action },
				{
					accessor: "target",
					title: targetLabel,
					hidden: events.every((event) => event.target == null),
					render: (event) => event.target,
				},
				{
					accessor: "source",
					title: sourceLabel,
					hidden: events.every((event) => event.source == null),
					render: (event) => (
						<Text inherit c="dimmed">
							{event.source}
						</Text>
					),
				},
			]}
			rowExpansion={{
				allowMultiple: true,
				expandable: ({ record }) => changeCount(record) > 0,
				expanded: { recordIds: expanded, onRecordIdsChange: setExpanded },
				content: ({ record }) => (
					<Box px="md" pb="md">
						<DiffView changes={record.changes ?? []} fields={fields} />
					</Box>
				),
			}}
		/>
	);
});

AuditLog.displayName = "mantine-blocks/AuditLog";
