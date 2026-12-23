import { type Factory, factory, useProps } from "@mantine/core";
import { IconDownload } from "@tabler/icons-react";
import type { DateLike } from "mantine-blocks";
import { RecordTable } from "mantine-blocks";
import { saasStatuses } from "../../shared/statuses";
import type { TableBlockProps } from "../../shared/tableProps";

export interface Invoice {
	id: string | number;
	number: string;
	issuedAt: DateLike;
	/** In the currency's smallest unit, such as cents */
	amount: number;
	currency: string;
	status: string;
	/** Adds a download button, such as for the PDF */
	href?: string;
}

export type InvoicesTableProps = TableBlockProps<Invoice> & {
	invoices: Invoice[];
	/** Fetches an invoice's file, such as a PDF behind a login, for a download button on every invoice in place of `href`. A `File` keeps its name. */
	onDownload?: (invoice: Invoice) => Promise<Blob> | Blob;
	/** Colours come from `BlocksProvider`'s `statuses` under this name @default "invoice" */
	statusNamespace?: string;
	/** Shown in the status badges, by status, over the defaults @default { paid: "Paid", due: "Due", overdue: "Overdue" } */
	statusLabels?: Record<string, string>;
	/** @default "Invoice" */
	numberLabel?: string;
	/** @default "Date" */
	dateLabel?: string;
	/** @default "Amount" */
	amountLabel?: string;
	/** @default "Status" */
	statusLabel?: string;
	/** Names a download button, in its tooltip and to screen readers @default (number) => `Download ${number}` */
	downloadLabel?: (number: string) => string;
};

export type InvoicesTableFactory = Factory<{
	props: InvoicesTableProps;
	ref: HTMLTableElement;
}>;

const defaultProps = {
	statusNamespace: "invoice",
	statusLabels: { paid: "Paid", due: "Due", overdue: "Overdue" } as Record<string, string>,
	numberLabel: "Invoice",
	dateLabel: "Date",
	amountLabel: "Amount",
	statusLabel: "Status",
	downloadLabel: (number: string) => `Download ${number}`,
} satisfies Partial<InvoicesTableProps>;

export const InvoicesTable = factory<InvoicesTableFactory>((_props) => {
	"use memo";

	const {
		invoices,
		onDownload,
		statusNamespace,
		statusLabels,
		numberLabel,
		dateLabel,
		amountLabel,
		statusLabel,
		downloadLabel,
		extraColumns = [],
		rowActions,
		...others
	} = useProps("InvoicesTable", defaultProps, _props);

	const statusOptions = Object.entries({ ...defaultProps.statusLabels, ...statusLabels }).map(([value, label]) => ({
		value,
		label,
		color: saasStatuses.invoice[value as keyof typeof saasStatuses.invoice],
	}));

	return (
		<RecordTable<Invoice>
			records={invoices}
			{...(others as object)}
			columns={[
				{ accessor: "number", title: numberLabel, type: "text" },
				{ accessor: "issuedAt", title: dateLabel, type: "date", visibleFrom: "xs" },
				{ accessor: "amount", title: amountLabel, type: "money", currency: (invoice) => invoice.currency },
				{
					accessor: "status",
					title: statusLabel,
					type: "enum",
					options: statusOptions,
					statusNamespace,
					visibleFrom: "xs",
				},
				...extraColumns,
			]}
			rowActions={(invoice) => [
				onDownload
					? {
							label: downloadLabel(invoice.number),
							icon: <IconDownload size="1em" aria-hidden />,
							download: () => onDownload(invoice),
						}
					: invoice.href !== undefined && {
							label: downloadLabel(invoice.number),
							icon: <IconDownload size="1em" aria-hidden />,
							href: invoice.href,
							target: "_blank",
						},
				...(rowActions?.(invoice) ?? []),
			]}
		/>
	);
});

InvoicesTable.displayName = "mantine-saas-kit/InvoicesTable";
