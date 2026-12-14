import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { SystemBanner } from "../SystemBanner";

const stop = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
	return (
		<Stack gap="md">
			<SystemBanner kind="impersonation" action={{ label: "Stop", run: stop }}>
				You're signed in as Ada Moreau from Acme Logistics. What you do counts as theirs.
			</SystemBanner>
			<SystemBanner kind="environment">Staging: the data resets every night.</SystemBanner>
		</Stack>
	);
}

const code = `
import { AppShell } from "@mantine/core";
import { SystemBanner } from "mantine-blocks";

// First in AppShell.Main, a banner spans it and stays under the header as the page scrolls
function Demo() {
  return (
    <AppShell.Main>
      <SystemBanner
        kind="impersonation"
        action={{ label: "Stop", run: () => api.stopImpersonating() }}
      >
        You're signed in as Ada Moreau from Acme Logistics. What you do counts as theirs.
      </SystemBanner>
      {/* The page */}
    </AppShell.Main>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
