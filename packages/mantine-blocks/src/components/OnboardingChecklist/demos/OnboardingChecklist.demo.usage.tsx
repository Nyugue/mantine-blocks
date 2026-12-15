import { Button } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { OnboardingChecklist } from "../OnboardingChecklist";

function Demo() {
	const [invited, setInvited] = useState(false);
	const [dismissed, setDismissed] = useState(false);

	if (dismissed) {
		return (
			<Button variant="default" onClick={() => setDismissed(false)}>
				Show the checklist
			</Button>
		);
	}

	return (
		<OnboardingChecklist
			maw={420}
			description="Northwind is almost ready for your team."
			completedMessage="You're all set."
			onDismiss={() => setDismissed(true)}
			steps={[
				{ id: "workspace", label: "Create your workspace", done: true },
				{
					id: "domain",
					label: "Verify acme.com",
					description: "Lets teammates join with their work email",
					done: true,
				},
				{
					id: "invite",
					label: "Invite your team",
					description: "Northwind works best with two or more people",
					done: invited,
					onClick: () => setInvited(true),
				},
				{ id: "billing", label: "Add a payment method", description: "Your trial ends in 14 days", href: "#billing" },
			]}
		/>
	);
}

const code = `
import { OnboardingChecklist } from "mantine-blocks";
import { useState } from "react";

function Demo() {
  const [invited, setInvited] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) {
    return null;
  }

  return (
    <OnboardingChecklist
      maw={420}
      description="Northwind is almost ready for your team."
      completedMessage="You're all set."
      onDismiss={() => setDismissed(true)}
      steps={[
        { id: "workspace", label: "Create your workspace", done: true },
        { id: "domain", label: "Verify acme.com", description: "Lets teammates join with their work email", done: true },
        {
          id: "invite",
          label: "Invite your team",
          description: "Northwind works best with two or more people",
          done: invited,
          onClick: () => setInvited(true),
        },
        { id: "billing", label: "Add a payment method", description: "Your trial ends in 14 days", href: "#billing" },
      ]}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
