import { DataList, Stack, Text, Title } from "@mantine/core";
import { useList, useOne } from "@refinedev/core";
import { DateText, MoneyText, Panel, UsageMeter } from "mantine-blocks";
import { InvoicesTable } from "mantine-blocks/datatable";
import type { Invite, Invoice, Subscription, User } from "./data";

const statusLabels = { paid: "Paid", due: "Due" };

export function meta() {
	return [{ title: "Billing | Tracker example | Mantine blocks" }];
}

export default function BillingPage() {
	const { result: subscription } = useOne<Subscription>({ resource: "subscriptions", id: "current" });
	const { result: invoices, query } = useList<Invoice>({
		resource: "invoices",
		pagination: { mode: "off" },
		sorters: [{ field: "issuedAt", order: "desc" }],
	});
	const { result: users } = useList<User>({ resource: "users", pagination: { mode: "off" } });
	const { result: invites } = useList<Invite>({ resource: "invites", pagination: { mode: "off" } });

	const seatsUsed = users.data.filter((user) => !user.removedAt).length + invites.data.length;

	return (
		<Stack gap="lg">
			<div>
				<Title order={3}>Billing</Title>
				<Text size="sm" c="dimmed">
					Your plan, what it covers and its invoices
				</Text>
			</div>

			{subscription && (
				<Panel title={`${subscription.plan} plan`}>
					<Stack gap="lg">
						<DataList>
							<DataList.Item>
								<DataList.ItemLabel>Price</DataList.ItemLabel>
								<DataList.ItemValue>
									<MoneyText amount={subscription.seatPrice * subscription.seats} currency={subscription.currency} /> a
									month
								</DataList.ItemValue>
							</DataList.Item>
							<DataList.Item>
								<DataList.ItemLabel>Renews</DataList.ItemLabel>
								<DataList.ItemValue>
									<DateText value={subscription.renewsAt} />
								</DataList.ItemValue>
							</DataList.Item>
						</DataList>

						<UsageMeter
							label="Seats"
							used={seatsUsed}
							limit={subscription.seats}
							description="Members and pending invites"
						/>
						<UsageMeter
							label="API calls this month"
							used={subscription.apiCalls}
							limit={subscription.apiCallLimit}
							compact
							description={
								<>
									Resets <DateText value={subscription.renewsAt} />
								</>
							}
						/>
					</Stack>
				</Panel>
			)}

			<Panel title="Invoices" bodyPadding={0}>
				<InvoicesTable invoices={invoices.data} statusLabels={statusLabels} fetching={query.isFetching} />
			</Panel>
		</Stack>
	);
}
