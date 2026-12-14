import { Alert, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import {
	type NotificationChannel,
	NotificationPreferences,
	type NotificationPreferencesValue,
	type NotificationType,
} from "../NotificationPreferences";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const channels: NotificationChannel[] = [
	{ value: "email", label: "Email" },
	{ value: "app", label: "In the app" },
	{ value: "push", label: "Push" },
];

const types: NotificationType[] = [
	{ value: "mentions", group: "Activity", label: "Mentions", description: "Someone @mentions you in a comment" },
	{ value: "assigned", group: "Activity", label: "Assigned to you" },
	{ value: "digest", group: "Activity", label: "Weekly digest", channels: ["email"] },
	{ value: "invoices", group: "Billing", label: "Invoices and receipts", channels: ["email"] },
	{
		value: "sign_in",
		group: "Security",
		label: "New sign-ins",
		description: "A device you haven't used before",
		disabledReason: "Security alerts always reach you by email and in the app",
	},
];

function Demo() {
	const [value, setValue] = useState<NotificationPreferencesValue>({
		mentions: ["email", "app", "push"],
		assigned: ["app"],
		digest: ["email"],
		invoices: ["email"],
		sign_in: ["email", "app"],
	});
	const [failure, setFailure] = useState<string | null>(null);

	return (
		<Stack maw={620}>
			<NotificationPreferences
				channels={channels}
				types={types}
				value={value}
				onChange={async (next) => {
					const previous = value;
					setValue(next);
					setFailure(null);
					await wait();
					if ((next.invoices ?? []).length === 0) {
						setValue(previous);
						setFailure("Invoices go to at least one channel while the account has a billing contact.");
					}
				}}
			/>
			{failure && (
				<Alert color="danger" variant="light" role="alert">
					{failure}
				</Alert>
			)}
		</Stack>
	);
}

const code = `
import { Alert, Stack } from "@mantine/core";
import {
  type NotificationChannel,
  NotificationPreferences,
  type NotificationPreferencesValue,
  type NotificationType,
} from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const channels: NotificationChannel[] = [
  { value: "email", label: "Email" },
  { value: "app", label: "In the app" },
  { value: "push", label: "Push" },
];

const types: NotificationType[] = [
  { value: "mentions", group: "Activity", label: "Mentions", description: "Someone @mentions you in a comment" },
  { value: "assigned", group: "Activity", label: "Assigned to you" },
  { value: "digest", group: "Activity", label: "Weekly digest", channels: ["email"] },
  { value: "invoices", group: "Billing", label: "Invoices and receipts", channels: ["email"] },
  {
    value: "sign_in",
    group: "Security",
    label: "New sign-ins",
    description: "A device you haven't used before",
    disabledReason: "Security alerts always reach you by email and in the app",
  },
];

function Demo() {
  const [value, setValue] = useState<NotificationPreferencesValue>({
    mentions: ["email", "app", "push"],
    assigned: ["app"],
    digest: ["email"],
    invoices: ["email"],
    sign_in: ["email", "app"],
  });
  const [failure, setFailure] = useState<string | null>(null);

  return (
    <Stack maw={620}>
      <NotificationPreferences
        channels={channels}
        types={types}
        value={value}
        onChange={async (next) => {
          const previous = value;
          setValue(next);
          setFailure(null);
          await wait();
          if ((next.invoices ?? []).length === 0) {
            setValue(previous);
            setFailure("Invoices go to at least one channel while the account has a billing contact.");
          }
        }}
      />
      {failure && (
        <Alert color="danger" variant="light" role="alert">
          {failure}
        </Alert>
      )}
    </Stack>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
