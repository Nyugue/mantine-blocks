import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { type PricingPlan, PricingTable } from "../PricingTable";

const code = `
import { useState } from "react";
import { type PricingPlan, PricingTable } from "mantine-saas-kit";

const plans: PricingPlan[] = [
	{
		id: "starter",
		name: "Starter",
		price: "Free",
		description: "For trying things out",
		features: ["3 members", "1 project", { label: "Audit log", included: false }],
	},
	{
		id: "team",
		name: "Team",
		price: { month: "€29", year: "€24" },
		period: { month: "per member, per month", year: "per member, per month, billed yearly" },
		description: "For a team that ships every week",
		badge: "Most popular",
		featured: true,
		features: ["Unlimited members", "Unlimited projects", "Audit log"],
	},
	{
		id: "enterprise",
		name: "Enterprise",
		price: "Custom",
		description: "For companies with their own rules",
		actionLabel: "Talk to sales",
		features: ["Everything in Team", "Single sign-on", "A named contact"],
	},
];

function Demo() {
	const [current, setCurrent] = useState("team");

	return (
		<PricingTable
			plans={plans}
			intervals={[
				{ value: "month", label: "Monthly" },
				{ value: "year", label: "Yearly" },
			]}
			currentPlan={current}
			onSelect={async (plan) => {
				await new Promise((resolve) => setTimeout(resolve, 600));
				setCurrent(plan.id);
			}}
		/>
	);
}
`;

const plans: PricingPlan[] = [
	{
		id: "starter",
		name: "Starter",
		price: "Free",
		description: "For trying things out",
		features: ["3 members", "1 project", { label: "Audit log", included: false }],
	},
	{
		id: "team",
		name: "Team",
		price: { month: "€29", year: "€24" },
		period: { month: "per member, per month", year: "per member, per month, billed yearly" },
		description: "For a team that ships every week",
		badge: "Most popular",
		featured: true,
		features: ["Unlimited members", "Unlimited projects", "Audit log"],
	},
	{
		id: "enterprise",
		name: "Enterprise",
		price: "Custom",
		description: "For companies with their own rules",
		actionLabel: "Talk to sales",
		features: ["Everything in Team", "Single sign-on", "A named contact"],
	},
];

function Demo() {
	const [current, setCurrent] = useState("team");

	return (
		<PricingTable
			plans={plans}
			intervals={[
				{ value: "month", label: "Monthly" },
				{ value: "year", label: "Yearly" },
			]}
			currentPlan={current}
			onSelect={async (plan) => {
				await new Promise((resolve) => setTimeout(resolve, 600));
				setCurrent(plan.id);
			}}
		/>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
