import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { TrialEndingBanner } from "../TrialEndingBanner";

const day = 86_400_000;
const now = Date.now();

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));
const fail = () =>
	new Promise((_, reject) => setTimeout(() => reject(new Error("The billing page didn't open. Try again.")), 800));

function Demo() {
	return (
		<Stack gap="md">
			<TrialEndingBanner endsAt={now + 12 * day} onChoosePlan={wait} />
			<TrialEndingBanner endsAt={now + 2 * day} onChoosePlan={fail} />
			<TrialEndingBanner endsAt={now - day} choosePlanHref="#billing" />
		</Stack>
	);
}

const code = `
import { AppShell } from "@mantine/core";
import { TrialEndingBanner } from "mantine-saas-kit";

const fail = () =>
  new Promise((_, reject) => setTimeout(() => reject(new Error("The billing page didn't open. Try again.")), 800));

// First in AppShell.Main, or in AppFrame's banner, it spans the page
function Demo({ trialEndsAt }: { trialEndsAt: Date }) {
  return (
    <AppShell.Main>
      <TrialEndingBanner endsAt={trialEndsAt} onChoosePlan={fail} />
      {/* The page */}
    </AppShell.Main>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
