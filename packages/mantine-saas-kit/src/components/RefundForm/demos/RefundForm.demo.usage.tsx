import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { RefundForm } from "../RefundForm";

const reasons = [
	{ value: "duplicate", label: "Duplicate payment" },
	{ value: "requested", label: "Requested by the customer" },
	{ value: "fraud", label: "Fraudulent payment" },
	{ value: "other", label: "Other", noteRequired: true },
];

const invoice = { number: "INV-2041", amount: 24900, currency: "USD" };

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
	const [refunded, setRefunded] = useState(5000);

	return (
		<RefundForm
			maw={420}
			amount={invoice.amount}
			refunded={refunded}
			currency={invoice.currency}
			reasons={reasons}
			onSubmit={async ({ amount, reason }) => {
				await wait();

				if (reason === "fraud") {
					throw new Error("Fraud refunds go through the disputes team.");
				}

				setRefunded(refunded + amount);
			}}
		/>
	);
}

const code = `
import { RefundForm } from "mantine-saas-kit";
import { useState } from "react";

const reasons = [
  { value: "duplicate", label: "Duplicate payment" },
  { value: "requested", label: "Requested by the customer" },
  { value: "fraud", label: "Fraudulent payment" },
  { value: "other", label: "Other", noteRequired: true },
];

const invoice = { number: "INV-2041", amount: 24900, currency: "USD" };

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
  const [refunded, setRefunded] = useState(5000);

  return (
    <RefundForm
      maw={420}
      amount={invoice.amount}
      refunded={refunded}
      currency={invoice.currency}
      reasons={reasons}
      onSubmit={async ({ amount, reason }) => {
        await wait();

        // Picking "Fraudulent payment" fails, to show the error
        if (reason === "fraud") {
          throw new Error("Fraud refunds go through the disputes team.");
        }

        setRefunded(refunded + amount);
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
