import { Button, Paper, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { CancelSubscriptionFlow } from "../CancelSubscriptionFlow";

const reasons = [
	{ value: "price", label: "It costs too much" },
	{ value: "features", label: "It's missing something we need" },
	{ value: "switching", label: "We're moving to another product" },
	{ value: "other", label: "Something else" },
];

const endsAt = Date.now() + 18 * 86_400_000;

const cancel = ({ reason }: { reason: string }) =>
	new Promise<void>((resolve, reject) =>
		setTimeout(
			() => (reason === "other" ? reject(new Error("Billing didn't answer. Try again in a minute.")) : resolve()),
			800,
		),
	);

function Demo() {
	return (
		<CancelSubscriptionFlow
			reasons={reasons}
			endsAt={endsAt}
			onCancel={cancel}
			offer={({ reason, close }) =>
				reason === "price" ? (
					<Paper withBorder p="md">
						<Stack gap="xs">
							<Text fw={500}>Stay for 30% less</Text>
							<Text size="sm" c="dimmed">
								Keep your plan at 30% off for the next three months.
							</Text>
							<Button onClick={close}>Take the offer</Button>
						</Stack>
					</Paper>
				) : null
			}
		>
			<Button variant="default" color="danger">
				Cancel subscription
			</Button>
		</CancelSubscriptionFlow>
	);
}

const code = `
import { Button, Paper, Stack, Text } from "@mantine/core";
import { CancelSubscriptionFlow } from "mantine-saas-kit";

const reasons = [
  { value: "price", label: "It costs too much" },
  { value: "features", label: "It's missing something we need" },
  { value: "switching", label: "We're moving to another product" },
  { value: "other", label: "Something else" },
];

// Picking "Something else" fails, to show the error
const cancel = ({ reason }: { reason: string }) =>
  new Promise<void>((resolve, reject) =>
    setTimeout(() => (reason === "other" ? reject(new Error("Billing didn't answer. Try again in a minute.")) : resolve()), 800),
  );

function Demo({ endsAt }: { endsAt: Date }) {
  return (
    <CancelSubscriptionFlow
      reasons={reasons}
      endsAt={endsAt}
      onCancel={cancel}
      offer={({ reason, close }) =>
        reason === "price" ? (
          <Paper withBorder p="md">
            <Stack gap="xs">
              <Text fw={500}>Stay for 30% less</Text>
              <Text size="sm" c="dimmed">
                Keep your plan at 30% off for the next three months.
              </Text>
              <Button onClick={close}>Take the offer</Button>
            </Stack>
          </Paper>
        ) : null
      }
    >
      <Button variant="default" color="danger">
        Cancel subscription
      </Button>
    </CancelSubscriptionFlow>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
