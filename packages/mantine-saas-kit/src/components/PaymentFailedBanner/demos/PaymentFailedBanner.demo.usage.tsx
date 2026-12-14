import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { PaymentFailedBanner } from "../PaymentFailedBanner";

const day = 86_400_000;
const now = Date.now();

const fail = () =>
	new Promise((_, reject) => setTimeout(() => reject(new Error("The payment portal didn't open. Try again.")), 800));

function Demo() {
	return (
		<Stack gap="md">
			<PaymentFailedBanner amount={4900} retryAt={now + 3 * day} updatePaymentHref="#billing" />
			<PaymentFailedBanner amount={14900} currency="USD" suspendsAt={now + 5 * day} onUpdatePayment={fail} />
		</Stack>
	);
}

const code = `
import { AppShell } from "@mantine/core";
import { PaymentFailedBanner } from "mantine-saas-kit";

const fail = () =>
  new Promise((_, reject) => setTimeout(() => reject(new Error("The payment portal didn't open. Try again.")), 800));

// First in AppShell.Main, or in AppFrame's banner, it spans the page
function Demo({ suspendsAt }: { suspendsAt: Date }) {
  return (
    <AppShell.Main>
      <PaymentFailedBanner amount={14900} currency="USD" suspendsAt={suspendsAt} onUpdatePayment={fail} />
      {/* The page */}
    </AppShell.Main>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
