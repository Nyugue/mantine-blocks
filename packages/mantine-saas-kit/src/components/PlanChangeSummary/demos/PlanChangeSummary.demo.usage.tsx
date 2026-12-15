import { Button, Modal } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import type { MantineDemo } from "@mantinex/demo";
import { PlanChangeSummary } from "../PlanChangeSummary";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
	const [opened, { open, close }] = useDisclosure(false);

	return (
		<>
			<Button onClick={open}>Switch to Pro</Button>
			<Modal opened={opened} onClose={close} title="Switch to Pro">
				<PlanChangeSummary
					from={{ name: "Starter", price: { amount: 1900, currency: "EUR", interval: "month" } }}
					to={{ name: "Pro", price: { amount: 4900, currency: "EUR", interval: "month" } }}
					lines={[
						{ label: "Unused time on Starter", amount: -1200 },
						{ label: "Pro until Jan 14", amount: 4900 },
					]}
					dueToday={3700}
					currency="EUR"
					nextRenewal={{ amount: 4900, renewsAt: "2027-01-14" }}
					onConfirm={async () => {
						await wait();
						close();
					}}
					onBack={close}
				/>
			</Modal>
		</>
	);
}

const code = `
import { Button, Modal } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { PlanChangeSummary } from "mantine-saas-kit";

function Demo() {
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <>
      <Button onClick={open}>Switch to Pro</Button>
      <Modal opened={opened} onClose={close} title="Switch to Pro">
        <PlanChangeSummary
          from={{ name: "Starter", price: { amount: 1900, currency: "EUR", interval: "month" } }}
          to={{ name: "Pro", price: { amount: 4900, currency: "EUR", interval: "month" } }}
          lines={[
            { label: "Unused time on Starter", amount: -1200 },
            { label: "Pro until Jan 14", amount: 4900 },
          ]}
          dueToday={3700}
          currency="EUR"
          nextRenewal={{ amount: 4900, renewsAt: "2027-01-14" }}
          onConfirm={async () => {
            await api.changePlan("pro");
            close();
          }}
          onBack={close}
        />
      </Modal>
    </>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code, centered: true };
