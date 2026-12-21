import { Button, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { PricingPlan } from "../../PricingTable/PricingTable";
import { ChangePlan } from "../ChangePlan";

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

const starter: PricingPlan = {
	id: "starter",
	name: "Starter",
	price: { month: 1900, year: 1500 },
	period: "per month",
	features: ["3 members", "1 project"],
};

const plans: PricingPlan[] = [
	starter,
	{
		id: "pro",
		name: "Pro",
		price: { month: 4900, year: 3900 },
		period: "per month",
		badge: "Most popular",
		featured: true,
		features: ["10 members", "Unlimited projects", "Audit log"],
	},
	{
		id: "business",
		name: "Business",
		price: { month: 14900, year: 11900 },
		period: "per month",
		features: ["Unlimited members", "Unlimited projects", "Single sign-on"],
	},
];

const intervals = [
	{ value: "month", label: "Monthly" },
	{ value: "year", label: "Yearly" },
];

const priceOf = (plan: PricingPlan, interval: string) => {
	const perMonth = typeof plan.price === "object" ? (plan.price[interval] ?? 0) : (plan.price ?? 0);

	return interval === "year" ? perMonth * 12 : perMonth;
};

function Demo() {
	const [current, setCurrent] = useState({ plan: starter, interval: "month" });

	return (
		<Stack align="center">
			<ChangePlan
				plans={plans}
				intervals={intervals}
				currentPlan={current.plan.id}
				currentInterval={current.interval}
				currency="EUR"
				preview={async (plan, interval = "month") => {
					await wait();
					const from = priceOf(current.plan, current.interval);
					const to = priceOf(plan, interval);

					return {
						from: { name: current.plan.name, price: { amount: from, interval: current.interval } },
						to: { name: plan.name, price: { amount: to, interval } },
						lines: [
							{ label: `Unused half of ${current.plan.name}`, amount: -Math.round(from / 2) },
							{ label: `${plan.name} for the rest of this period`, amount: Math.round(to / 2) },
						],
						dueToday: Math.max(0, Math.round(to / 2) - Math.round(from / 2)),
						nextRenewal: { amount: to, renewsAt: "2027-01-14" },
					};
				}}
				onConfirm={async (plan, interval = "month") => {
					await wait();

					if (plan.id === "business") {
						throw new Error("Your card was declined. Update it and try again.");
					}

					setCurrent({ plan, interval });
				}}
			>
				<Button variant="filled">Change plan</Button>
			</ChangePlan>
			<Text size="sm">
				On {current.plan.name}, billed {current.interval === "year" ? "yearly" : "monthly"}
			</Text>
		</Stack>
	);
}

const code = `
import { Button, Stack, Text } from "@mantine/core";
import { ChangePlan, type PricingPlan } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

const starter: PricingPlan = {
  id: "starter",
  name: "Starter",
  price: { month: 1900, year: 1500 },
  period: "per month",
  features: ["3 members", "1 project"],
};

const plans: PricingPlan[] = [
  starter,
  {
    id: "pro",
    name: "Pro",
    price: { month: 4900, year: 3900 },
    period: "per month",
    badge: "Most popular",
    featured: true,
    features: ["10 members", "Unlimited projects", "Audit log"],
  },
  {
    id: "business",
    name: "Business",
    price: { month: 14900, year: 11900 },
    period: "per month",
    features: ["Unlimited members", "Unlimited projects", "Single sign-on"],
  },
];

const intervals = [
  { value: "month", label: "Monthly" },
  { value: "year", label: "Yearly" },
];

const priceOf = (plan: PricingPlan, interval: string) => {
  const perMonth = typeof plan.price === "object" ? (plan.price[interval] ?? 0) : (plan.price ?? 0);
  return interval === "year" ? perMonth * 12 : perMonth;
};

function Demo() {
  const [current, setCurrent] = useState({ plan: starter, interval: "month" });

  return (
    <Stack align="center">
      <ChangePlan
        plans={plans}
        intervals={intervals}
        currentPlan={current.plan.id}
        currentInterval={current.interval}
        currency="EUR"
        preview={async (plan, interval = "month") => {
          await wait();
          const from = priceOf(current.plan, current.interval);
          const to = priceOf(plan, interval);

          return {
            from: { name: current.plan.name, price: { amount: from, interval: current.interval } },
            to: { name: plan.name, price: { amount: to, interval } },
            lines: [
              { label: \`Unused half of \${current.plan.name}\`, amount: -Math.round(from / 2) },
              { label: \`\${plan.name} for the rest of this period\`, amount: Math.round(to / 2) },
            ],
            dueToday: Math.max(0, Math.round(to / 2) - Math.round(from / 2)),
            nextRenewal: { amount: to, renewsAt: "2027-01-14" },
          };
        }}
        onConfirm={async (plan, interval = "month") => {
          await wait();

          if (plan.id === "business") {
            throw new Error("Your card was declined. Update it and try again.");
          }

          setCurrent({ plan, interval });
        }}
      >
        <Button variant="filled">Change plan</Button>
      </ChangePlan>
      <Text size="sm">
        On {current.plan.name}, billed {current.interval === "year" ? "yearly" : "monthly"}
      </Text>
    </Stack>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
