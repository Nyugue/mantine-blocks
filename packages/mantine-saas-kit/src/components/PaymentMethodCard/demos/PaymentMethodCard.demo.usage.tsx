import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { type PaymentMethod, PaymentMethodCard } from "../PaymentMethodCard";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const today = new Date();

const methods: (PaymentMethod | null)[] = [
	{ type: "card", brand: "visa", last4: "4242", expMonth: 8, expYear: today.getFullYear() + 2, holder: "Ada Moreau" },
	{ type: "card", brand: "mastercard", last4: "4444", expMonth: today.getMonth() + 1, expYear: today.getFullYear() },
	{ type: "card", brand: "amex", last4: "0005", expMonth: 3, expYear: today.getFullYear() - 1 },
	{ type: "sepa_debit", last4: "3000", bank: "BNP Paribas" },
	null,
];

function Demo() {
	return (
		<Stack gap="sm">
			{methods.map((method) => (
				<PaymentMethodCard key={method?.last4 ?? "none"} method={method} onUpdate={wait} />
			))}
		</Stack>
	);
}

const code = `
import { Stack } from "@mantine/core";
import { type PaymentMethod, PaymentMethodCard } from "mantine-saas-kit";

const today = new Date();

const methods: (PaymentMethod | null)[] = [
  { type: "card", brand: "visa", last4: "4242", expMonth: 8, expYear: today.getFullYear() + 2, holder: "Ada Moreau" },
  { type: "card", brand: "mastercard", last4: "4444", expMonth: today.getMonth() + 1, expYear: today.getFullYear() },
  { type: "card", brand: "amex", last4: "0005", expMonth: 3, expYear: today.getFullYear() - 1 },
  { type: "sepa_debit", last4: "3000", bank: "BNP Paribas" },
  null,
];

function Demo() {
  return (
    <Stack gap="sm">
      {methods.map((method) => (
        <PaymentMethodCard key={method?.last4 ?? "none"} method={method} onUpdate={() => api.openPaymentPortal()} />
      ))}
    </Stack>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 480 };
