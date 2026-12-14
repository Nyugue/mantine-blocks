import type { MantineDemo } from "@mantinex/demo";
import { UsageMeter } from "../../UsageMeter";
import { BillingOverview, type BillingOverviewProps } from "../BillingOverview";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const statusLabels = { trialing: "Trial", active: "Active", past_due: "Past due", canceled: "Canceled" };

const code = `
import { BillingOverview, UsageMeter } from "mantine-saas-kit";

const statusLabels = { trialing: "Trial", active: "Active", past_due: "Past due", canceled: "Canceled" };

function Demo() {
  return (
    <BillingOverview
      plan="Pro"{{props}}
      statusLabels={statusLabels}
      price={{ amount: 4900, currency: "EUR", interval: "month" }}
      renewsAt="2027-01-14"
      nextInvoice={{ amount: 14700, currency: "EUR", dueAt: "2027-01-14" }}
      paymentMethod={{ type: "card", brand: "visa", last4: "4242", expMonth: 8, expYear: 2028, holder: "Ada Moreau" }}
      onChangePlan={() => setPricingOpened(true)}
      onUpdatePayment={() => api.openPaymentPortal()}
    >
      <UsageMeter label="Seats" used={3} limit={5} mt="lg" />
    </BillingOverview>
  );
}
`;

function Demo(props: Partial<BillingOverviewProps>) {
	return (
		<BillingOverview
			plan="Pro"
			statusLabels={statusLabels}
			price={{ amount: 4900, currency: "EUR", interval: "month" }}
			renewsAt="2027-01-14"
			nextInvoice={{ amount: 14700, currency: "EUR", dueAt: "2027-01-14" }}
			paymentMethod={{ type: "card", brand: "visa", last4: "4242", expMonth: 8, expYear: 2028, holder: "Ada Moreau" }}
			onChangePlan={wait}
			onUpdatePayment={wait}
			{...props}
		>
			<UsageMeter label="Seats" used={3} limit={5} mt="lg" />
		</BillingOverview>
	);
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	maxWidth: 560,
	controls: [
		{
			prop: "status",
			type: "select",
			initialValue: "active",
			libraryValue: null,
			data: ["trialing", "active", "past_due", "canceled"],
		},
	],
};
