import { Button } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { CancelSubscription } from "../CancelSubscription";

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
		<CancelSubscription
			reasons={reasons}
			endsAt={endsAt}
			onCancel={cancel}
			offer={({ reason }) =>
				reason === "price"
					? {
							description: "Stay, and keep your plan at 30% off for the next three months.",
							acceptLabel: "Take 30% off",
							onAccept: () => new Promise((resolve) => setTimeout(resolve, 800)),
						}
					: null
			}
		>
			<Button variant="default" color="danger">
				Cancel subscription
			</Button>
		</CancelSubscription>
	);
}

const code = `
import { Button } from "@mantine/core";
import { CancelSubscription } from "mantine-saas-kit";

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
    <CancelSubscription
      reasons={reasons}
      endsAt={endsAt}
      onCancel={cancel}
      offer={({ reason }) =>
        reason === "price"
          ? {
              description: "Stay, and keep your plan at 30% off for the next three months.",
              acceptLabel: "Take 30% off",
              onAccept: () => new Promise((resolve) => setTimeout(resolve, 800)),
            }
          : null
      }
    >
      <Button variant="default" color="danger">
        Cancel subscription
      </Button>
    </CancelSubscription>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
